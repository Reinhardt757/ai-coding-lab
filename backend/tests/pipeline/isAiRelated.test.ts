import { describe, expect, it } from 'vitest';
import {
  isAiRelated,
  isAiRelatedByTitle,
  shouldSkipIngestAiFilter,
} from '../../pipeline/util/isAiRelated.js';

describe('isAiRelated', () => {
  it('matches AI in title', () => {
    expect(isAiRelatedByTitle('OpenAI releases new model')).toBe(true);
    expect(isAiRelatedByTitle('大模型监管新规出台')).toBe(true);
  });

  it('rejects unrelated title without AI in body', () => {
    expect(isAiRelated('Stock market rally continues', 'Fed raises rates')).toBe(
      false,
    );
  });

  it('matches body when title has no keyword', () => {
    expect(
      isAiRelated('Weekly roundup', 'Companies invest heavily in LLM APIs'),
    ).toBe(true);
  });

  it('skips filter for 量子位 and arXiv sources', () => {
    expect(shouldSkipIngestAiFilter('量子位')).toBe(true);
    expect(shouldSkipIngestAiFilter('arXiv (cs.AI)')).toBe(true);
    expect(shouldSkipIngestAiFilter('TechCrunch AI')).toBe(false);
  });
});
