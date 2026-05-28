/**
 * charts 阶段：由 structured 本地聚合统计，不调用 LLM。
 *
 * 输出字段与前端 ChartsSection 契约一致（topicDistribution、eventTypeDistribution）。
 * analysis 参数保留签名以便日后扩展（当前未使用）。
 */
import type { AnalysisResult } from '../../schema/analysis-result.js';
import type { StructuredNewsItem } from '../../schema/news-item.js';
import {
  labelEventType,
  labelSentiment,
  labelTopic,
  type ChartsOutput,
} from '../util/reportLabels.js';

export type { ChartsOutput };

export function buildCharts(
  structured: StructuredNewsItem[],
  _analysis: AnalysisResult,
): ChartsOutput {
  const topicMap: Record<string, number> = {};
  const eventTypeMap: Record<string, number> = {};
  const sentimentMap: Record<string, number> = {};

  for (const item of structured) {
    for (const t of item.topics) {
      topicMap[t] = (topicMap[t] ?? 0) + 1;
    }
    eventTypeMap[item.eventType] =
      (eventTypeMap[item.eventType] ?? 0) + 1;
    sentimentMap[item.sentiment] = (sentimentMap[item.sentiment] ?? 0) + 1;
  }

  return {
    topicDistribution: Object.entries(topicMap)
      .map(([key, count]) => ({ label: labelTopic(key), count }))
      .sort((a, b) => b.count - a.count),
    eventTypeDistribution: Object.entries(eventTypeMap)
      .map(([key, count]) => ({ label: labelEventType(key), count }))
      .sort((a, b) => b.count - a.count),
    sentimentBreakdown: Object.entries(sentimentMap).map(([key, count]) => ({
      label: labelSentiment(key),
      count,
    })),
    sourceCount: structured.length,
  };
}
