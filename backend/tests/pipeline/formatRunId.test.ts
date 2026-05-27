import { describe, expect, it } from 'vitest';
import { createRunIdFromTimestamp } from '../../pipeline/util/formatRunId.js';

describe('createRunIdFromTimestamp', () => {
  it('formats local timestamp as YYYYMMDD-HHMMSS', () => {
    const id = createRunIdFromTimestamp(new Date('2026-05-28T16:45:14'));
    expect(id).toMatch(/^\d{8}-\d{6}$/);
    expect(id).toBe('20260528-164514');
  });
});
