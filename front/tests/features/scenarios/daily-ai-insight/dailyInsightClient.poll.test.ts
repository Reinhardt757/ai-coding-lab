import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { pollUntilDone } from '../../../../src/features/scenarios/daily-ai-insight/api/dailyInsightClient';

describe('pollUntilDone', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('calls onProgress on each status fetch until done', async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'running',
          progress: { phase: 'extract', current: 1, total: 5 },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          status: 'running',
          progress: { phase: 'analyze', current: 0, total: 1 },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ status: 'done', runId: 'run-test' }),
      });

    const onProgress = vi.fn();
    const finalPromise = pollUntilDone('run-test', { onProgress });
    await vi.runAllTimersAsync();
    const final = await finalPromise;

    expect(final.status).toBe('done');
    expect(onProgress).toHaveBeenCalledTimes(3);
    expect(onProgress.mock.calls[0]?.[0]?.progress?.phase).toBe('extract');
    expect(onProgress.mock.calls[2]?.[0]?.status).toBe('done');
  });
});
