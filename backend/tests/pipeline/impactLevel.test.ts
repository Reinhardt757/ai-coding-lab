import { describe, expect, it } from 'vitest';
import type { StructuredNewsItem } from '../../schema/news-item.js';
import {
  isFinanceRelevantItem,
  resolveImpactLevel,
} from '../../pipeline/util/impactLevel.js';

const fundingItem: StructuredNewsItem = {
  id: 'f1',
  topics: ['funding'],
  entities: [],
  sentiment: 'positive',
  eventType: 'funding',
  oneLineSummary: '某公司完成 B 轮融资，估值达 10 亿美元。',
  keyClaims: ['融资 1 亿美元'],
  confidence: 0.9,
};

const techItem: StructuredNewsItem = {
  id: 't1',
  topics: ['model'],
  entities: [],
  sentiment: 'neutral',
  eventType: 'release',
  oneLineSummary: '新模型发布，性能提升。',
  keyClaims: ['benchmark 提升'],
  confidence: 0.8,
};

describe('isFinanceRelevantItem', () => {
  it('detects funding topic and event type', () => {
    expect(isFinanceRelevantItem(fundingItem)).toBe(true);
    expect(isFinanceRelevantItem(techItem)).toBe(false);
  });
});

const weakFinanceTextItem: StructuredNewsItem = {
  id: 'w1',
  topics: ['product'],
  entities: [],
  sentiment: 'neutral',
  eventType: 'release',
  oneLineSummary: '资本市场对 AI 估值预期下调，融资节奏放缓。',
  keyClaims: ['估值承压'],
  confidence: 0.8,
};

describe('resolveImpactLevel', () => {
  it('bumps low to at least medium when finance related (text signal)', () => {
    expect(
      resolveImpactLevel('low', ['w1'], [weakFinanceTextItem]),
    ).toBe('medium');
  });

  it('bumps to high for strong funding signal', () => {
    expect(
      resolveImpactLevel('medium', ['f1'], [fundingItem]),
    ).toBe('high');
  });

  it('keeps llm high for non-finance items', () => {
    expect(
      resolveImpactLevel('high', ['t1'], [techItem]),
    ).toBe('high');
  });
});
