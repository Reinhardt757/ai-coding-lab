import { describe, expect, it } from 'vitest';
import { AnalysisResultSchema } from '../../schema/analysis-result.js';
import { StructuredNewsItemSchema } from '../../schema/news-item.js';
import { buildCharts } from '../../pipeline/steps/buildCharts.js';

describe('buildCharts', () => {
  it('aggregates topic and sentiment counts', () => {
    const items = [
      StructuredNewsItemSchema.parse({
        id: 'a',
        topics: ['model', 'product'],
        entities: [],
        sentiment: 'positive',
        eventType: 'release',
        oneLineSummary: '摘要 A 足够长用于测试统计聚合逻辑。',
        keyClaims: ['c1'],
        confidence: 0.9,
      }),
      StructuredNewsItemSchema.parse({
        id: 'b',
        topics: ['model'],
        entities: [],
        sentiment: 'neutral',
        eventType: 'other',
        oneLineSummary: '摘要 B 足够长用于测试统计聚合逻辑。',
        keyClaims: ['c2'],
        confidence: 0.8,
      }),
    ];
    const analysis = AnalysisResultSchema.parse({
      hotspots: [
        {
          title: 'h',
          summary: 's',
          relatedNewsIds: ['a'],
        },
      ],
      trends: [
        { dimension: 'technology', insight: 't', evidenceNewsIds: ['a'] },
      ],
      risksOrOpportunities: [],
    });
    const charts = buildCharts(items, analysis);
    const modelCount = charts.topicDistribution.find((t) => t.label === 'model');
    expect(modelCount?.count).toBe(2);
    expect(charts.sentimentBreakdown.length).toBeGreaterThan(0);
  });
});
