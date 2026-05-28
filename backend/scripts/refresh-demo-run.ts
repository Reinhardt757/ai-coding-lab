/**
 * 根据 logs/<runId> 的 analysis/structured 与当前 raw，刷新 report/charts/structured 落盘样例。
 * 用法：tsx scripts/refresh-demo-run.ts [runId]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AnalysisResultSchema } from '../schema/analysis-result.js';
import { StructuredNewsItemSchema } from '../schema/news-item.js';
import { buildCharts } from '../pipeline/steps/buildCharts.js';
import { buildReportView } from '../pipeline/steps/buildReportView.js';
import {
  buildTitleById,
  buildUrlById,
  enrichChartsForApi,
  mergeStructuredTitles,
  mergeStructuredUrls,
  ORIGINAL_TITLE_MISSING,
  resolveOriginalTitle,
} from '../pipeline/util/reportLabels.js';
import { getRunDir } from '../pipeline/util/resolveRunDir.js';

const runId = process.argv[2] ?? '20260528-004356';
const runDir = getRunDir(runId);
let titleById = buildTitleById();

const structuredDoc = JSON.parse(
  readFileSync(join(runDir, 'structured.json'), 'utf-8'),
) as { items: unknown[]; meta: Record<string, unknown> };

const items = structuredDoc.items.map((raw) => {
  const item = StructuredNewsItemSchema.parse(raw);
  const title = resolveOriginalTitle(item, titleById);
  return {
    ...item,
    title: title === ORIGINAL_TITLE_MISSING ? undefined : title,
  };
});

structuredDoc.items = items;
titleById = mergeStructuredTitles(titleById, items);
const urlById = mergeStructuredUrls(buildUrlById(), items);
writeFileSync(
  join(runDir, 'structured.json'),
  JSON.stringify(structuredDoc, null, 2),
);

const analysis = AnalysisResultSchema.parse(
  JSON.parse(readFileSync(join(runDir, 'analysis.json'), 'utf-8')),
);

const charts = enrichChartsForApi(buildCharts(items, analysis));
writeFileSync(join(runDir, 'charts.json'), JSON.stringify(charts, null, 2));

const meta = JSON.parse(readFileSync(join(runDir, 'meta.json'), 'utf-8')) as {
  runId: string;
  generatedAt: string;
};

const reportView = buildReportView(
  analysis,
  titleById,
  urlById,
  meta.runId,
  meta.generatedAt,
);
writeFileSync(join(runDir, 'report.json'), JSON.stringify(reportView, null, 2));

console.log(`Refreshed ${runDir}`);
