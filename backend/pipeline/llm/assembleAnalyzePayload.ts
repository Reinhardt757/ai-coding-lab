/**
 * 组装 analyze 阶段的 LLM 输入 payload。
 *
 * 合规约束（笔试要求）：
 *   - 仅包含 structured 字段（oneLineSummary、topics、entities 等）
 *   - 禁止带入 ingest 阶段的 contentTruncated 或原文
 */
import type { StructuredNewsItem } from '../../schema/news-item.js';

/** 序列化后嵌入 analyze.user.md 的 {{payloadJson}} */
export type AnalyzePayload = {
  itemCount: number;
  topicDistribution: Record<string, number>;
  sentimentBreakdown: Record<string, number>;
  items: {
    id: string;
    title: string;
    oneLineSummary: string;
    topics: string[];
    sentiment: string;
    eventType: string;
    entities: string[];
    keyClaims: string[];
  }[];
};

export function assembleAnalyzePayload(
  items: StructuredNewsItem[],
  titleById: Map<string, string>,
): AnalyzePayload {
  const topicDistribution: Record<string, number> = {};
  const sentimentBreakdown: Record<string, number> = {};

  for (const item of items) {
    sentimentBreakdown[item.sentiment] =
      (sentimentBreakdown[item.sentiment] ?? 0) + 1;
    for (const topic of item.topics) {
      topicDistribution[topic] = (topicDistribution[topic] ?? 0) + 1;
    }
  }

  return {
    itemCount: items.length,
    topicDistribution,
    sentimentBreakdown,
    items: items.map((item) => ({
      id: item.id,
      title: (titleById.get(item.id) ?? item.id).slice(0, 120),
      oneLineSummary: item.oneLineSummary,
      topics: item.topics,
      sentiment: item.sentiment,
      eventType: item.eventType,
      entities: item.entities.slice(0, 3),
      keyClaims: item.keyClaims.slice(0, 3),
    })),
  };
}
