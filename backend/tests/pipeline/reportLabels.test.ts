import { describe, expect, it } from 'vitest';
import { StructuredNewsItemSchema } from '../../schema/news-item.js';
import {
  buildTitleById,
  enrichChartsForApi,
  enrichStructuredItem,
  isLikelySummaryAsTitle,
  labelSentiment,
  labelTopic,
  labelsForNewsIds,
  ORIGINAL_TITLE_MISSING,
  resolveNewsTitle,
  resolveOriginalTitle,
} from '../../pipeline/util/reportLabels.js';

describe('reportLabels', () => {
  it('maps topic and sentiment enums to Chinese', () => {
    expect(labelTopic('model')).toBe('大模型');
    expect(labelSentiment('positive')).toBe('正面');
  });

  it('resolveNewsTitle matches by suffix when prefix differs', () => {
    const map = new Map([
      [
        'rss-the-verge-ai-https___www_theverge_com__p_937650',
        'Verge Article Title',
      ],
    ]);
    const wrongPrefix =
      'rss-techcrunch-ai-https___www_theverge_com__p_937650';
    expect(resolveNewsTitle(wrongPrefix, map)).toBe('Verge Article Title');
  });

  it('labelsForNewsIds omits unresolved internal ids', () => {
    const map = new Map([['news-a', 'Title A']]);
    const labels = labelsForNewsIds(
      ['news-a', 'rss-unknown-id-https___x_com__p_999'],
      map,
    );
    expect(labels).toEqual(['Title A']);
    expect(labels.some((l) => l.startsWith('rss-'))).toBe(false);
  });

  it('enrichStructuredItem localizes topics and sentiment', () => {
    const item = StructuredNewsItemSchema.parse({
      id: 'n1',
      topics: ['model'],
      entities: [],
      sentiment: 'neutral',
      eventType: 'other',
      oneLineSummary: '这是一条足够长的测试摘要用于展示字段映射逻辑。',
      keyClaims: ['c1'],
      confidence: 0.8,
    });
    const map = new Map([['n1', 'News Title']]);
    const view = enrichStructuredItem(item, map);
    expect(view.title).toBe('News Title');
    expect(view.topics).toEqual(['大模型']);
    expect(view.sentiment).toBe('中性');
    expect(view.sentimentKey).toBe('neutral');
  });

  it('enrichChartsForApi localizes English labels', () => {
    const enriched = enrichChartsForApi({
      topicDistribution: [{ label: 'product', count: 2 }],
      sentimentBreakdown: [{ label: 'neutral', count: 1 }],
    });
    expect(enriched.topicDistribution[0]?.label).toBe('产品');
    expect(enriched.sentimentBreakdown[0]?.label).toBe('中性');
  });

  it('does not use oneLineSummary as title when map has no title', () => {
    const item = StructuredNewsItemSchema.parse({
      id: 'orphan-id',
      topics: ['other'],
      entities: [],
      sentiment: 'neutral',
      eventType: 'other',
      oneLineSummary: '这是一条足够长的测试摘要，不应被当作原文标题展示。',
      keyClaims: ['c1'],
      confidence: 0.8,
    });
    const view = enrichStructuredItem(item, new Map());
    expect(view.title).toBe(ORIGINAL_TITLE_MISSING);
    expect(view.title).not.toBe(item.oneLineSummary.slice(0, 80));
  });

  it('rejects summary-truncated disk title and prefers map', () => {
    const summary =
      'AI startup raises funding at high valuation, doubling its valuation in eight months.';
    const item = StructuredNewsItemSchema.parse({
      id: 'n-bad-disk',
      title: 'AI startup raises funding at high valuation, doubling its',
      topics: ['funding'],
      entities: [],
      sentiment: 'positive',
      eventType: 'funding',
      oneLineSummary: summary,
      keyClaims: ['c1'],
      confidence: 0.9,
    });
    expect(isLikelySummaryAsTitle(item.title!, summary)).toBe(true);
    const map = new Map([['n-bad-disk', 'Real RSS Headline']]);
    expect(resolveOriginalTitle(item, map)).toBe('Real RSS Headline');
  });

  it('buildTitleById merges normalized over ingest', () => {
    const map = buildTitleById([
      {
        id: 'only-in-run',
        title: 'Run Title',
        source: 'x',
        publishedAt: '2026-01-01',
        contentTruncated: 'body',
      },
    ]);
    expect(map.get('only-in-run')).toBe('Run Title');
  });
});
