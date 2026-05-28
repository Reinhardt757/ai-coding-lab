import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { ingestAll } from '../../pipeline/steps/01-ingest.js';

const fixtureRawNews = join(
  dirname(fileURLToPath(import.meta.url)),
  '../fixtures/raw-news.json',
);

describe('ingestAll', () => {
  it('loads at least 10 normalized items from raw news', () => {
    const items = ingestAll(undefined, fixtureRawNews);
    expect(items.length).toBeGreaterThanOrEqual(10);
    const first = items[0];
    expect(first.id).toBeTruthy();
    expect(first.title.length).toBeGreaterThan(0);
    expect(first.contentTruncated.length).toBeGreaterThan(0);
    expect(first.contentTruncated.length).toBeLessThanOrEqual(2500);
  });

  it('respects limit option', () => {
    const items = ingestAll(3, fixtureRawNews);
    expect(items).toHaveLength(3);
  });

  it('drops non-AI items that slipped into raw', () => {
    const items = ingestAll(undefined, fixtureRawNews);
    for (const item of items) {
      const haystack = `${item.title} ${item.contentTruncated}`.toLowerCase();
      const isQbitai = item.source === '量子位';
      const isArxiv = /arxiv/i.test(item.source);
      if (!isQbitai && !isArxiv) {
        expect(haystack).toMatch(
          /\b(ai|llm|gpt|openai|agent|大模型|人工智能|机器学习)\b/,
        );
      }
    }
  });
});
