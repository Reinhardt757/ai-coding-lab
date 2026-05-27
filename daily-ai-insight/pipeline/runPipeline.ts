import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONFIG, PATHS } from './config.js';
import { ingestAll } from './steps/01-ingest.js';
import { extractAndValidate } from './llm/extract.js';
import { assembleAnalyzePayload } from './llm/assembleAnalyzePayload.js';
import { callAnalyze } from './llm/analyze.js';
import { buildCharts } from './steps/buildCharts.js';
import { renderReport } from './steps/05-report.js';
import type { StructuredNewsItem } from '../schema/news-item.js';
import { mapWithConcurrency } from './util/concurrency.js';
import { fetchLatestRawNews } from './fetchRawNews.js';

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

/** 生成 runId，格式 YYYYMMDD-HHMMSS，与 routes.newRunId 一致 */
function formatRunId(date: Date): string {
  /** 时间字段补零为两位 */
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`;
}

/**
 * 笔试流水线主入口（八步）：ingest → 逐条 extract+validate → structured → analyze → charts → report → meta。
 * 仅 extract（每条 1 次）与 analyze（共 1 次）调用 LLM；quarantine 条目不进入 analyze。
 */
export async function runPipeline(
  opts: RunPipelineOptions = {},
): Promise<RunPipelineResult> {
  const runId = opts.runId ?? formatRunId(new Date());
  mkdirSync(PATHS.output, { recursive: true });
  mkdirSync(PATHS.quarantine, { recursive: true });
  mkdirSync(join(PATHS.logs, runId), { recursive: true });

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

  // 并发受 EXTRACT_CONCURRENCY 限制，避免 DeepSeek 429；进度供前端 /api/run/status 展示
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
      structured.push(result.data);
    } else {
      // 隔离条目不进入 analysis，避免脏数据污染跨条热点归纳
      quarantineCount += 1;
      writeFileSync(
        join(PATHS.quarantine, `${item.id}.json`),
        JSON.stringify({ errors: result.reason, item }, null, 2),
      );
    }
  }

  if (structured.length === 0) {
    throw new Error('No structured items after extract; check raw data or LLM');
  }

  const generatedAt = new Date().toISOString();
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
    join(PATHS.output, 'structured.json'),
    JSON.stringify(structuredDoc, null, 2),
  );

  // analyze 全批仅 1 次 LLM；输入无正文，见 assembleAnalyzePayload
  opts.onProgress?.({ phase: 'analyze', current: 0, total: 1 });
  const titleById = new Map(normalized.map((n) => [n.id, n.title]));
  const payload = assembleAnalyzePayload(structured, titleById);
  const analysis = await callAnalyze(payload, runId);
  writeFileSync(
    join(PATHS.output, 'analysis.json'),
    JSON.stringify(analysis, null, 2),
  );

  // 图表由 structured 统计生成，不额外调模型
  const charts = buildCharts(structured, analysis);
  writeFileSync(
    join(PATHS.output, 'charts.json'),
    JSON.stringify(charts, null, 2),
  );

  const reportMd = renderReport(analysis);
  writeFileSync(join(PATHS.output, 'report.md'), reportMd, 'utf-8');

  const meta = {
    runId,
    finishedAt: generatedAt,
    itemCount: structured.length,
    quarantineCount,
    generatedAt,
  };
  writeFileSync(join(PATHS.output, 'meta.json'), JSON.stringify(meta, null, 2));

  opts.onProgress?.({ phase: 'analyze', current: 1, total: 1 });

  return { runId, itemCount: structured.length, quarantineCount };
}
