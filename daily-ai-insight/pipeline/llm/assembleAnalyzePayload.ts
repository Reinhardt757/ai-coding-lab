import type { StructuredNewsItem } from '../../schema/news-item.js';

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
    entities: string[];
  }[];
};

/** 聚合分析输入：仅 structured 摘要 + 统计，禁止带入各条原文 content（笔试合规） */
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
      entities: item.entities.slice(0, 3),
    })),
  };
}
