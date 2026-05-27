import { describe, expect, it } from 'vitest';
import { validateStructured } from '../../pipeline/steps/03-validate.js';

describe('validateStructured', () => {
  it('accepts valid structured payload', () => {
    const result = validateStructured(
      {
        id: 'news-test-1',
        topics: ['model'],
        entities: ['OpenAI'],
        sentiment: 'neutral',
        eventType: 'release',
        oneLineSummary: '这是一条足够长的测试摘要用于通过校验。',
        keyClaims: ['claim one'],
        confidence: 0.8,
      },
      'news-test-1',
    );
    expect(result.ok).toBe(true);
  });

  it('rejects id mismatch', () => {
    const result = validateStructured(
      {
        id: 'wrong-id',
        topics: ['model'],
        entities: [],
        sentiment: 'neutral',
        eventType: 'other',
        oneLineSummary: '这是一条足够长的测试摘要用于通过校验。',
        keyClaims: ['claim'],
        confidence: 0.5,
      },
      'news-test-1',
    );
    expect(result.ok).toBe(false);
  });
});
