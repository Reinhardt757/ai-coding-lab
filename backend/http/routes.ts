import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Hono } from 'hono';
import { AnalysisResultSchema } from '../schema/analysis-result.js';
import { StructuredNewsItemSchema } from '../schema/news-item.js';
import { runPipeline } from '../pipeline/index.js';
import { buildReportView } from '../pipeline/steps/buildReportView.js';
import {
  buildTitleById,
  enrichChartsForApi,
  enrichStructuredForApi,
  mergeStructuredTitles,
  type ChartsOutput,
} from '../pipeline/util/reportLabels.js';
import { createRunIdFromTimestamp } from '../pipeline/util/formatRunId.js';
import {
  getRunDir,
  isCompleteRunDir,
  resolveLatestRunDir,
} from '../pipeline/util/resolveRunDir.js';
import {
  getRunState,
  setDone,
  setFailed,
  setProgress,
  setRunning,
} from './runState.js';

const app = new Hono();

function readJsonFile<T>(filePath: string): T | null {
  if (!existsSync(filePath)) return null;
  return JSON.parse(readFileSync(filePath, 'utf-8')) as T;
}

/** 读盘 GET：runId 必填，且对应 run 已完整落盘（running 中返回 null → 404） */
function resolveRunDirForArtifact(runId: string | undefined): string | null {
  if (!runId) return null;
  const state = getRunState();
  if (state.status === 'running' && state.runId === runId) {
    return null;
  }
  const runDir = getRunDir(runId);
  if (!isCompleteRunDir(runDir)) return null;
  return runDir;
}

/** GET /api/health */
app.get('/api/health', (c) =>
  c.json({ ok: true, version: '0.1.0' }),
);

/** GET /api/meta — ?runId= 读指定 run；无 runId 时回退最新完整 run（冷启动） */
app.get('/api/meta', (c) => {
  const runId = c.req.query('runId');
  let runDir: string | null;
  if (runId) {
    runDir = resolveRunDirForArtifact(runId);
    if (!runDir && getRunState().runId === runId && getRunState().status === 'running') {
      return c.json({ error: 'run in progress' }, 404);
    }
  } else {
    runDir = resolveLatestRunDir();
  }
  if (!runDir) return c.json({ error: 'not found' }, 404);
  const meta = readJsonFile<Record<string, unknown>>(join(runDir, 'meta.json'));
  if (!meta) return c.json({ error: 'not found' }, 404);
  return c.json(meta);
});

/** GET /api/structured — ?runId= 必填 */
app.get('/api/structured', (c) => {
  const runId = c.req.query('runId');
  if (!runId) return c.json({ error: 'runId required' }, 400);
  const runDir = resolveRunDirForArtifact(runId);
  if (!runDir) return c.json({ error: 'not found' }, 404);
  const data = readJsonFile<{ items: unknown[]; meta: unknown }>(
    join(runDir, 'structured.json'),
  );
  if (!data) return c.json({ error: 'not found' }, 404);
  const items = data.items.map((raw) => StructuredNewsItemSchema.parse(raw));
  const titleById = mergeStructuredTitles(buildTitleById(), items);
  return c.json({
    items: enrichStructuredForApi(items, titleById),
    meta: data.meta,
  });
});

/** GET /api/charts — ?runId= 必填 */
app.get('/api/charts', (c) => {
  const runId = c.req.query('runId');
  if (!runId) return c.json({ error: 'runId required' }, 400);
  const runDir = resolveRunDirForArtifact(runId);
  if (!runDir) return c.json({ error: 'not found' }, 404);
  const data = readJsonFile<ChartsOutput>(join(runDir, 'charts.json'));
  if (!data) return c.json({ error: 'not found' }, 404);
  return c.json(enrichChartsForApi(data));
});

/** GET /api/report — ?runId= 必填 */
app.get('/api/report', (c) => {
  const runId = c.req.query('runId');
  if (!runId) return c.json({ error: 'runId required' }, 400);
  const runDir = resolveRunDirForArtifact(runId);
  if (!runDir) return c.json({ error: 'not found' }, 404);
  const analysis = readJsonFile<unknown>(join(runDir, 'analysis.json'));
  const meta = readJsonFile<{
    runId?: string;
    generatedAt?: string;
  }>(join(runDir, 'meta.json'));
  if (!analysis || !meta) return c.json({ error: 'not found' }, 404);
  const parsed = AnalysisResultSchema.parse(analysis);
  const structuredOnDisk = readJsonFile<{ items: { id: string; title?: string; oneLineSummary?: string }[] }>(
    join(runDir, 'structured.json'),
  );
  const titleById = mergeStructuredTitles(
    buildTitleById(),
    structuredOnDisk?.items ?? [],
  );
  const report = buildReportView(
    parsed,
    titleById,
    meta.runId ?? runId,
    meta.generatedAt ?? '',
  );
  return c.json(report);
});

/** GET /api/analysis — ?runId= 必填 */
app.get('/api/analysis', (c) => {
  const runId = c.req.query('runId');
  if (!runId) return c.json({ error: 'runId required' }, 400);
  const runDir = resolveRunDirForArtifact(runId);
  if (!runDir) return c.json({ error: 'not found' }, 404);
  const data = readJsonFile<unknown>(join(runDir, 'analysis.json'));
  if (!data) return c.json({ error: 'not found' }, 404);
  return c.json(data);
});

/** GET /api/run/status — ?runId= 必填；与 POST 返回的 runId 对齐轮询 */
app.get('/api/run/status', (c) => {
  const runId = c.req.query('runId');
  if (!runId) return c.json({ error: 'runId required' }, 400);

  const state = getRunState();
  if (state.runId === runId) {
    return c.json(state);
  }

  const runDir = getRunDir(runId);
  if (isCompleteRunDir(runDir)) {
    return c.json({ status: 'done', runId });
  }

  if (state.status === 'running' && state.runId && state.runId !== runId) {
    return c.json({ error: 'not found' }, 404);
  }

  return c.json({ error: 'not found' }, 404);
});

app.post('/api/run', async (c) => {
  const runId = createRunIdFromTimestamp();
  if (!setRunning(runId)) {
    const active = getRunState();
    return c.json(
      { error: 'pipeline already running', runId: active.runId },
      409,
    );
  }
  runPipeline({ runId, onProgress: (p) => setProgress(p) })
    .then((result) => setDone(result.runId))
    .catch((err: Error) => setFailed(err.message, runId));
  return c.json({ runId }, 202);
});

app.post('/api/run/sync', async (c) => {
  const runId = createRunIdFromTimestamp();
  if (!setRunning(runId)) {
    const active = getRunState();
    return c.json(
      { error: 'pipeline already running', runId: active.runId },
      409,
    );
  }
  try {
    const result = await runPipeline({ runId, onProgress: (p) => setProgress(p) });
    setDone(result.runId);
    return c.json({ runId: result.runId });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    setFailed(message, runId);
    return c.json({ error: message }, 500);
  }
});

export { app };
