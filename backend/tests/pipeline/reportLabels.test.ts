import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { StructuredNewsItemSchema } from '../../schema/news-item.js';
import {
  buildTitleById,
  buildEvidenceMapsForRun,
  enrichChartsForApi,
  resolveStructuredDiskTitle,
  buildUrlById,
  enrichStructuredItem,
  isLikelySummaryAsTitle,
  labelEventType,
  labelSentiment,
  labelTopic,
  labelsForNewsIds,
  newsRefsForNewsIds,
  ORIGINAL_TITLE_MISSING,
  resolveNewsTitle,
  resolveOriginalTitle,
} from '../../pipeline/util/reportLabels.js';

describe('reportLabels', () => {
  it('maps topic, event type and sentiment enums to Chinese', () => {
    expect(labelTopic('model')).toBe('大模型');
    expect(labelTopic('application')).toBe('行业应用');
    expect(labelEventType('regulation')).toBe('监管');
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
    const urlMap = new Map([['n1', 'https://example.com/n1']]);
    const view = enrichStructuredItem(item, map, urlMap);
    expect(view.title).toBe('News Title');
    expect(view.sourceUrl).toBe('https://example.com/n1');
    expect(view.topics).toEqual(['大模型']);
    expect(view.sentiment).toBe('中性');
    expect(view.sentimentKey).toBe('neutral');
    expect(view.eventTypeLabel).toBe('其他');
  });

  it('enrichChartsForApi localizes English labels', () => {
    const enriched = enrichChartsForApi({
      topicDistribution: [{ label: 'product', count: 2 }],
      eventTypeDistribution: [{ label: 'release', count: 1 }],
    });
    expect(enriched.topicDistribution[0]?.label).toBe('产品');
    expect(enriched.eventTypeDistribution[0]?.label).toBe('发布');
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
    const view = enrichStructuredItem(item, new Map(), new Map());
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

  it('newsRefsForNewsIds includes sourceUrl when mapped', () => {
    const titleMap = new Map([['news-a', 'Title A']]);
    const urlMap = new Map([['news-a', 'https://example.com/a']]);
    const refs = newsRefsForNewsIds(['news-a'], titleMap, urlMap);
    expect(refs).toEqual([
      { title: 'Title A', sourceUrl: 'https://example.com/a' },
    ]);
  });

  it('buildUrlById merges normalized urls', () => {
    const map = buildUrlById([
      {
        id: 'only-in-run',
        title: 'Run Title',
        source: 'x',
        publishedAt: '2026-01-01',
        url: 'https://example.com/run',
        contentTruncated: 'body',
      },
    ]);
    expect(map.get('only-in-run')).toBe('https://example.com/run');
  });

  it('resolveStructuredDiskTitle keeps disk title when map misses', () => {
    const item = StructuredNewsItemSchema.parse({
      id: 'orphan',
      title: 'Disk Title Kept',
      topics: ['other'],
      entities: [],
      sentiment: 'neutral',
      eventType: 'other',
      oneLineSummary: '这是一条足够长的测试摘要用于展示落盘标题保留逻辑。',
      keyClaims: ['c1'],
      confidence: 0.8,
    });
    expect(resolveStructuredDiskTitle(item, new Map())).toBe('Disk Title Kept');
  });

  it('buildEvidenceMapsForRun prefers normalized snapshot', () => {
    const runDir = join(
      import.meta.dirname,
      '../../logs/evidence-maps-test-run',
    );
    mkdirSync(runDir, { recursive: true });
    writeFileSync(
      join(runDir, 'normalized.json'),
      JSON.stringify({
        items: [
          {
            id: 'snap-1',
            title: 'Snapshot Title',
            source: 'x',
            publishedAt: '2026-01-01T00:00:00.000Z',
            contentTruncated: 'body',
          },
        ],
      }),
    );
    const { titleById } = buildEvidenceMapsForRun(runDir, [
      {
        id: 'snap-1',
        oneLineSummary: '摘要足够长用于测试快照标题映射优先级。',
      },
    ]);
    expect(titleById.get('snap-1')).toBe('Snapshot Title');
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
