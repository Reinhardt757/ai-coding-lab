/**
 * Daily AI Insight 流水线编排入口。
 *
 * 阶段顺序（详见 backend/docs/pipeline.md）：
 *   fetch → ingest → extract+validate → structured.json
 *     → analyze → charts → report → meta
 *
 * LLM 调用边界（笔试合规）：
 *   - extract：每条新闻独立 1～2 次（Zod 失败重试 1 次），输入单条截断正文
 *   - analyze：整批仅 1 次，输入为 structured 摘要 + 统计，禁止带入原文 content
 *
 * 产物目录：logs/<runId>/
 * LLM 审计：logs/<runId>/llm/extract-*.json、analyze-trace.json
 * 隔离条目：logs/<runId>/llm/extract-failed-*.json（不参与 analyze）
 */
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
import {
  buildTitleById,
  buildUrlById,
  mergeStructuredTitles,
  mergeStructuredUrls,
} from './util/reportLabels.js';

/** HTTP /api/run/status 与 CLI onProgress 共用的进度快照 */
export type PipelineProgress = {
  /** extract 阶段按条递增；analyze 阶段固定 total=1 */
  phase: 'extract' | 'analyze';
  current: number;
  total: number;
};

export type RunPipelineOptions = {
  /** 限制 ingest 条数（调试或单测缩短耗时） */
  limit?: number;
  /** 指定 runId；默认 YYYYMMDD-HHMMSS，用作 logs 子目录名 */
  runId?: string;
  /** 各阶段进度回调；POST /api/run 异步任务写入 runState */
  onProgress?: (progress: PipelineProgress) => void;
  /** 为 false 时跳过 data/scripts/fetch_news.py（单测用 fixture 复制出的 raw） */
  fetchLatest?: boolean;
};

export type RunPipelineResult = {
  runId: string;
  /** 校验通过并写入 structured.json 的条数 */
  itemCount: number;
  /** extract 两次仍失败、已隔离的条数 */
  quarantineCount: number;
};

/**
 * 流水线主入口：按序执行各阶段并落盘。
 * 任一步骤抛错则整轮失败（HTTP 层将 run 标为 error）；extract 单条失败仅隔离，不中断整批。
 */
export async function runPipeline(
  opts: RunPipelineOptions = {},
): Promise<RunPipelineResult> {
  // ── 0. 初始化 run 目录 ──────────────────────────────────────────────
  const runId = opts.runId ?? createRunIdFromTimestamp();
  const runDir = getRunDir(runId);
  mkdirSync(runDir, { recursive: true });
  mkdirSync(getLlmLogDir(runId), { recursive: true });

  // ── 1. fetch：拉取多源 RSS/API → data/raw/news_raw.json ─────────────
  const shouldFetch = opts.fetchLatest !== false && !CONFIG.skipNewsFetch;
  if (shouldFetch) {
    fetchLatestRawNews();
  }

  // ── 2. ingest：读 raw、去 HTML、截断正文 → NormalizedNewsItem[] ────
  const normalized = ingestAll(opts.limit);
  writeFileSync(
    join(runDir, 'normalized.json'),
    JSON.stringify({ items: normalized }, null, 2),
  );
  const total = normalized.length;
  let extractDone = 0;
  const structured: StructuredNewsItem[] = [];
  let quarantineCount = 0;

  opts.onProgress?.({ phase: 'extract', current: 0, total });

  // ── 3. extract + validate：并发逐条调 DeepSeek，最多 2 次/条 ───────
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

  // 成功条目合并 title（供 report 证据链）；失败条目写 extract-failed 日志
  for (const { item, result } of results) {
    if (result.ok) {
      structured.push({
        ...result.data,
        title: item.title,
        ...(item.url?.trim() ? { url: item.url.trim() } : {}),
      });
    } else {
      quarantineCount += 1;
      writeExtractFailureLog(runId, item, result.reason);
    }
  }

  if (structured.length === 0) {
    throw new Error('No structured items after extract; check raw data or LLM');
  }

  // ── 4. writeStructured：落盘 structured.json ───────────────────────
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

  // ── 5. analyze：全批 structured 摘要 → 热点/趋势/风险（1 次 LLM）────
  opts.onProgress?.({ phase: 'analyze', current: 0, total: 1 });
  const titleById = mergeStructuredTitles(buildTitleById(normalized), structured);
  const urlById = mergeStructuredUrls(buildUrlById(normalized), structured);
  const payload = assembleAnalyzePayload(structured, titleById);
  const analysis = await callAnalyze(payload, runId);
  writeFileSync(
    join(runDir, 'analysis.json'),
    JSON.stringify(analysis, null, 2),
  );

  // ── 6. charts：本地统计 topics/sentiment，不调模型 ───────────────────
  const charts = buildCharts(structured, analysis);
  writeFileSync(join(runDir, 'charts.json'), JSON.stringify(charts, null, 2));

  // ── 7. report：Markdown 样例 + JSON 视图（与 GET /api/report 同源）──
  const reportMd = renderReport(analysis, structured, titleById);
  writeFileSync(join(runDir, 'report.md'), reportMd, 'utf-8');

  const reportView = buildReportView(
    analysis,
    structured,
    titleById,
    urlById,
    runId,
    generatedAt,
  );
  writeFileSync(
    join(runDir, 'report.json'),
    JSON.stringify(reportView, null, 2),
  );

  // ── 8. meta：运行元信息；GET /api/meta 用于前端冷启动选 runId ───────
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
