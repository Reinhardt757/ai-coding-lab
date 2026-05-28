/**
 * 根据 logs/<runId> 的 analysis/structured 与标题映射，刷新 report/charts/structured 落盘样例。
 * 用法：tsx scripts/refresh-demo-run.ts [runId]
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { NormalizedNewsItem } from '../schema/news-item.js';
import { AnalysisResultSchema } from '../schema/analysis-result.js';
import { StructuredNewsItemSchema } from '../schema/news-item.js';
import { buildCharts } from '../pipeline/steps/buildCharts.js';
import { buildReportView } from '../pipeline/steps/buildReportView.js';
import {
  buildEvidenceMapsForRun,
  buildTitleById,
  buildUrlById,
  enrichChartsForApi,
  resolveNewsTitle,
  resolveNewsUrl,
  resolveStructuredDiskTitle,
} from '../pipeline/util/reportLabels.js';
import { getRunDir } from '../pipeline/util/resolveRunDir.js';

const runId = process.argv[2] ?? '20260528-004356';
const runDir = getRunDir(runId);
const normalizedPath = join(runDir, 'normalized.json');

/** 旧 run 无快照时，用当前 ingest + id 解析尽量回填（仍可能缺条目） */
function backfillNormalizedSnapshotIfMissing(
  structuredIds: string[],
): void {
  if (existsSync(normalizedPath)) return;
  const titleById = buildTitleById();
  const urlById = buildUrlById();
  const items: NormalizedNewsItem[] = [];
  for (const id of structuredIds) {
    const title = resolveNewsTitle(id, titleById);
    if (!title) continue;
    const url = resolveNewsUrl(id, urlById);
    items.push({
      id,
      title,
      source: 'backfill',
      publishedAt: '1970-01-01T00:00:00.000Z',
      contentTruncated: title,
      ...(url ? { url } : {}),
    });
  }
  writeFileSync(normalizedPath, JSON.stringify({ items }, null, 2));
}

const structuredDoc = JSON.parse(
  readFileSync(join(runDir, 'structured.json'), 'utf-8'),
) as { items: unknown[]; meta: Record<string, unknown> };

const parsedItems = structuredDoc.items.map((raw) =>
  StructuredNewsItemSchema.parse(raw),
);
backfillNormalizedSnapshotIfMissing(parsedItems.map((item) => item.id));
const { titleById, urlById } = buildEvidenceMapsForRun(runDir, parsedItems);

const items = parsedItems.map((item) => {
  const title = resolveStructuredDiskTitle(item, titleById);
  const fromDiskUrl = item.url?.trim();
  const mappedUrl = urlById.get(item.id);
  return {
    ...item,
    ...(title ? { title } : {}),
    ...(fromDiskUrl || mappedUrl
      ? { url: fromDiskUrl ?? mappedUrl }
      : {}),
  };
});

structuredDoc.items = items;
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
  items,
  titleById,
  urlById,
  meta.runId,
  meta.generatedAt,
);
writeFileSync(join(runDir, 'report.json'), JSON.stringify(reportView, null, 2));

console.log(`Refreshed ${runDir}`);
