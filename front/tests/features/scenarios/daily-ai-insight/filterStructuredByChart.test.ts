import { describe, expect, it } from 'vitest';
import { filterStructuredByChart } from '../../../../src/features/scenarios/daily-ai-insight/filterStructuredByChart';
import type { StructuredNewsItem } from '../../../../src/features/scenarios/daily-ai-insight/types';

const sampleItem = (
  overrides: Partial<StructuredNewsItem>,
): StructuredNewsItem => ({
  id: 'n1',
  title: 'T',
  topics: ['大模型'],
  entities: [],
  sentiment: '中性',
  sentimentKey: 'neutral',
  eventType: 'release',
  eventTypeLabel: '发布',
  oneLineSummary: '摘要足够长用于测试筛选逻辑通过校验。',
  keyClaims: ['c'],
  confidence: 0.8,
  ...overrides,
});

describe('filterStructuredByChart', () => {
  const items = [
    sampleItem({ id: 'a', topics: ['大模型', '产品'] }),
    sampleItem({
      id: 'b',
      topics: ['政策'],
      eventType: 'regulation',
      eventTypeLabel: '监管',
    }),
  ];

  it('returns all items when filter is null', () => {
    expect(filterStructuredByChart(items, null)).toHaveLength(2);
  });

  it('filters by topic label', () => {
    const filtered = filterStructuredByChart(items, {
      dimension: 'topic',
      label: '政策',
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.id).toBe('b');
  });

  it('filters by event type label', () => {
    const filtered = filterStructuredByChart(items, {
      dimension: 'eventType',
      label: '发布',
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.id).toBe('a');
  });
});
