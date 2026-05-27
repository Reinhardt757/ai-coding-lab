import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Hono } from 'hono';
import { PATHS } from '../pipeline/config.js';
import { runPipeline } from '../pipeline/runPipeline.js';
import {
  getRunState,
  setDone,
  setFailed,
  setProgress,
  setRunning,
} from './runState.js';

const app = new Hono();

/**
 * 读 output/ 落盘 JSON；文件不存在返回 null。
 * 前端 Dashboard 的数据源，不经过内存缓存。
 */
function readJsonFile<T>(filePath: string): T | null {
  if (!existsSync(filePath)) return null;
  return JSON.parse(readFileSync(filePath, 'utf-8')) as T;
}

/** GET /api/health — 存活探针 */
app.get('/api/health', (c) =>
  c.json({ ok: true, version: '0.1.0' }),
);

/** GET /api/meta — 最近一次流水线的 runId、条数、时间戳 */
app.get('/api/meta', (c) => {
  const meta = readJsonFile<Record<string, unknown>>(join(PATHS.output, 'meta.json'));
  if (!meta) return c.json({ error: 'not found' }, 404);
  return c.json(meta);
});

/** GET /api/structured — 逐条结构化结果列表 */
app.get('/api/structured', (c) => {
  const data = readJsonFile<{ items: unknown[]; meta: unknown }>(
    join(PATHS.output, 'structured.json'),
  );
  if (!data) return c.json({ error: 'not found' }, 404);
  return c.json({
    items: data.items,
    meta: data.meta,
  });
});

/** GET /api/charts — 话题/情感分布（供前端条形图） */
app.get('/api/charts', (c) => {
  const data = readJsonFile<unknown>(join(PATHS.output, 'charts.json'));
  if (!data) return c.json({ error: 'not found' }, 404);
  return c.json(data);
});

// 报告正文在 report.md，元信息在 meta.json；合并返回便于前端一次拿到 runId / 生成时间
app.get('/api/report', (c) => {
  const meta = readJsonFile<{ runId: string; generatedAt: string }>(
    join(PATHS.output, 'meta.json'),
  );
  const reportPath = join(PATHS.output, 'report.md');
  if (!meta || !existsSync(reportPath)) {
    return c.json({ error: 'not found' }, 404);
  }
  const markdown = readFileSync(reportPath, 'utf-8');
  return c.json({
    markdown,
    generatedAt: meta.generatedAt,
    runId: meta.runId,
  });
});

/** GET /api/analysis — 原始聚合分析 JSON（前端 Dashboard 未直接使用） */
app.get('/api/analysis', (c) => {
  const data = readJsonFile<unknown>(join(PATHS.output, 'analysis.json'));
  if (!data) return c.json({ error: 'not found' }, 404);
  return c.json(data);
});

/** GET /api/run/status — 进程内流水线状态与进度 */
app.get('/api/run/status', (c) => c.json(getRunState()));

/** 为本次 POST /api/run 生成唯一 runId */
function newRunId(): string {
  const d = new Date();
  /** 数字补零为两位，用于 runId 时间片段 */
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

/**
 * 触发整轮流水线（异步）。
 * - 202：已接受，进度见 GET /api/run/status
 * - 409：本进程已有 running，前端应改为轮询、勿重复 POST
 * 一次 POST 对应后端 N 次 extract + 1 次 analyze，非前端多次调模型。
 */
app.post('/api/run', async (c) => {
  const runId = newRunId();
  if (!setRunning(runId)) {
    return c.json({ error: 'pipeline already running' }, 409);
  }
  runPipeline({ runId, onProgress: (p) => setProgress(p) })
    .then((result) => setDone(result.runId))
    .catch((err: Error) => setFailed(err.message, runId));
  return c.json({ runId }, 202);
});

/** POST /api/run/sync — 同步跑完流水线（CLI/调试，前端默认用异步 /api/run） */
app.post('/api/run/sync', async (c) => {
  const runId = newRunId();
  if (!setRunning(runId)) {
    return c.json({ error: 'pipeline already running' }, 409);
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
