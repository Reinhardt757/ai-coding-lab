import type { AnalysisResult } from '../../schema/analysis-result.js';
import type { StructuredNewsItem } from '../../schema/news-item.js';

export type ChartsOutput = {
  topicDistribution: { label: string; count: number }[];
  sentimentBreakdown: { label: string; count: number }[];
  sourceCount?: number;
};

/** 由 structured 条目的 topics/sentiment 计数，与前端 ChartsSection 字段对齐 */
export function buildCharts(
  structured: StructuredNewsItem[],
  _analysis: AnalysisResult,
): ChartsOutput {
  const topicMap: Record<string, number> = {};
  const sentimentMap: Record<string, number> = {};
  const sources = new Set<string>();

  for (const item of structured) {
    for (const t of item.topics) {
      topicMap[t] = (topicMap[t] ?? 0) + 1;
    }
    sentimentMap[item.sentiment] = (sentimentMap[item.sentiment] ?? 0) + 1;
  }

  return {
    topicDistribution: Object.entries(topicMap)
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count),
    sentimentBreakdown: Object.entries(sentimentMap).map(([label, count]) => ({
      label,
      count,
    })),
    sourceCount: sources.size || structured.length,
  };
}
