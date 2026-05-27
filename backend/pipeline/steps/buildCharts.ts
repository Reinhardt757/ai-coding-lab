import type { AnalysisResult } from '../../schema/analysis-result.js';
import type { StructuredNewsItem } from '../../schema/news-item.js';
import {
  labelSentiment,
  labelTopic,
  type ChartsOutput,
} from '../util/reportLabels.js';

export type { ChartsOutput };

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
      .map(([key, count]) => ({ label: labelTopic(key), count }))
      .sort((a, b) => b.count - a.count),
    sentimentBreakdown: Object.entries(sentimentMap).map(([key, count]) => ({
      label: labelSentiment(key),
      count,
    })),
    sourceCount: sources.size || structured.length,
  };
}
