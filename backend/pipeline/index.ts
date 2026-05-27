import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONFIG } from './config.js';
import { ingestAll } from './steps/01-ingest.js';
import { extractAndValidate } from './llm/extract.js';
import { assembleAnalyzePayload } from './llm/assembleAnalyzePayload.js';
import { callAnalyze } from './llm/analyze.js';
import { buildCharts } from './steps/buildCharts.js';
import { renderReport } from './steps/05-report.js';
import { buildReportView } from './steps/buildReportView.js';
import type { StructuredNewsItem } from '../schema/news-item.js';
import { mapWithConcurrency } from './util/concurrency.js';
import { fetchLatestRawNews } from './fetchRawNews.js';
import { formatGeneratedAt } from './util/formatGeneratedAt.js';
import { createRunIdFromTimestamp } from './util/formatRunId.js';
import { getLlmLogDir, getRunDir } from './util/resolveRunDir.js';
import { writeExtractFailureLog } from './util/writeExtractFailureLog.js';
import { buildTitleById, mergeStructuredTitles } from './util/reportLabels.js';

export type PipelineProgress = {
  phase: 'extract' | 'analyze';
  current: number;
  total: number;
};

export type RunPipelineOptions = {
  limit?: number;
  runId?: string;
  onProgress?: (progress: PipelineProgress) => void;
  /** 为 false 时跳过 data/scripts/fetch_news.py（单测用 fixture 复制出的 raw） */
  fetchLatest?: boolean;
};

export type RunPipelineResult = {
  runId: string;
  itemCount: number;
  quarantineCount: number;
};

/**
 * 流水线主入口（`pipeline/index.ts`）：ingest → 逐条 extract+validate → structured → analyze → charts → report → meta。
 * 产物写入 logs/<runId>/；runId 默认由当前时间戳生成；失败条目写入 llm/extract-failed-*.json。
 */
export async function runPipeline(
  opts: RunPipelineOptions = {},
): Promise<RunPipelineResult> {
  const runId = opts.runId ?? createRunIdFromTimestamp();
  const runDir = getRunDir(runId);
  mkdirSync(runDir, { recursive: true });
  mkdirSync(getLlmLogDir(runId), { recursive: true });

  const shouldFetch = opts.fetchLatest !== false && !CONFIG.skipNewsFetch;
  if (shouldFetch) {
    fetchLatestRawNews();
  }

  const normalized = ingestAll(opts.limit);
  const total = normalized.length;
  let extractDone = 0;
  const structured: StructuredNewsItem[] = [];
  let quarantineCount = 0;

  opts.onProgress?.({ phase: 'extract', current: 0, total });

  const results = await mapWithConcurrency(
    normalized,
    CONFIG.extractConcurrency,
    async (item) => {
      const result = await extractAndValidate(item, runId);
      extractDone += 1;
      opts.onProgress?.({
        phase: 'extract',
        current: extractDone,
        total,
      });
      return { item, result };
    },
  );

  for (const { item, result } of results) {
    if (result.ok) {
      structured.push({ ...result.data, title: item.title });
    } else {
      quarantineCount += 1;
      writeExtractFailureLog(runId, item, result.reason);
    }
  }

  if (structured.length === 0) {
    throw new Error('No structured items after extract; check raw data or LLM');
  }

  const generatedAt = formatGeneratedAt(new Date());
  const structuredDoc = {
    items: structured,
    meta: {
      runId,
      itemCount: structured.length,
      quarantineCount,
      generatedAt,
    },
  };
  writeFileSync(
    join(runDir, 'structured.json'),
    JSON.stringify(structuredDoc, null, 2),
  );

  opts.onProgress?.({ phase: 'analyze', current: 0, total: 1 });
  const titleById = mergeStructuredTitles(buildTitleById(normalized), structured);
  const payload = assembleAnalyzePayload(structured, titleById);
  const analysis = await callAnalyze(payload, runId);
  writeFileSync(
    join(runDir, 'analysis.json'),
    JSON.stringify(analysis, null, 2),
  );

  const charts = buildCharts(structured, analysis);
  writeFileSync(join(runDir, 'charts.json'), JSON.stringify(charts, null, 2));

  const reportMd = renderReport(analysis, titleById);
  writeFileSync(join(runDir, 'report.md'), reportMd, 'utf-8');

  const reportView = buildReportView(
    analysis,
    titleById,
    runId,
    generatedAt,
  );
  writeFileSync(
    join(runDir, 'report.json'),
    JSON.stringify(reportView, null, 2),
  );

  const meta = {
    runId,
    finishedAt: generatedAt,
    itemCount: structured.length,
    quarantineCount,
    generatedAt,
  };
  writeFileSync(join(runDir, 'meta.json'), JSON.stringify(meta, null, 2));

  opts.onProgress?.({ phase: 'analyze', current: 1, total: 1 });

  return { runId, itemCount: structured.length, quarantineCount };
}
