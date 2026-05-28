import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runProgressiveDashboard } from '../../../../src/features/scenarios/daily-ai-insight/api/dailyInsightClient';

const OLD_RUN = '20260527-100000';
const NEW_RUN = '20260528-120000';
const STORAGE_KEY = 'dailyInsightRunId';

const mockStructured = { items: [{ id: 'new-item' }] };
const mockCharts = { topicDistribution: [{ topic: 'AI', count: 1 }] };
const mockReport = { hotspots: [{ title: 'new-hotspot' }] };

function mockFetchResponse(body: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    json: async () => body,
  };
}

function urlPath(input: RequestInfo | URL): string {
  const raw =
    typeof input === 'string'
      ? input
      : input instanceof URL
        ? input.pathname + input.search
        : input.url;
  return raw.replace(/^https?:\/\/[^/]+/, '');
}

describe('runProgressiveDashboard resume stored runId', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', fetchMock);
    sessionStorage.clear();
    sessionStorage.setItem(STORAGE_KEY, NEW_RUN);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
    sessionStorage.clear();
  });

  it('prefers sessionStorage run over /api/meta on refresh after regenerate (done)', async () => {
    fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const path = urlPath(input);
      if (path === '/api/run/status?runId=20260528-120000') {
        return mockFetchResponse({ status: 'done', runId: NEW_RUN });
      }
      if (path.startsWith('/api/structured?runId=20260528-120000')) {
        return mockFetchResponse(mockStructured);
      }
      if (path.startsWith('/api/charts?runId=20260528-120000')) {
        return mockFetchResponse(mockCharts);
      }
      if (path.startsWith('/api/report?runId=20260528-120000')) {
        return mockFetchResponse(mockReport);
      }
      if (path === '/api/meta') {
        return mockFetchResponse({ runId: OLD_RUN });
      }
      if (path.startsWith(`/api/structured?runId=${OLD_RUN}`)) {
        return mockFetchResponse({ items: [{ id: 'old-item' }] });
      }
      throw new Error(`unexpected fetch: ${path}`);
    });

    const onStructured = vi.fn();
    const result = await runProgressiveDashboard({ onStructured });

    expect(result.runId).toBe(NEW_RUN);
    expect(onStructured).toHaveBeenCalledWith(mockStructured);
    expect(fetchMock.mock.calls.some(([u]) => urlPath(u) === '/api/meta')).toBe(
      false,
    );
  });

  it('resumes polling for running stored runId instead of loading meta or POST', async () => {
    fetchMock.mockImplementation((input: RequestInfo | URL) => {
      const path = urlPath(input);
      if (path === '/api/run/status?runId=20260528-120000') {
        const callIndex = fetchMock.mock.calls.filter(([u]) =>
          urlPath(u).startsWith('/api/run/status'),
        ).length;
        if (callIndex <= 1) {
          return mockFetchResponse({
            status: 'running',
            runId: NEW_RUN,
            progress: { phase: 'extract', current: 1, total: 5 },
          });
        }
        return mockFetchResponse({ status: 'done', runId: NEW_RUN });
      }
      if (path.startsWith('/api/structured?runId=20260528-120000')) {
        return mockFetchResponse(mockStructured);
      }
      if (path.startsWith('/api/charts?runId=20260528-120000')) {
        return mockFetchResponse(mockCharts);
      }
      if (path.startsWith('/api/report?runId=20260528-120000')) {
        return mockFetchResponse(mockReport);
      }
      if (path === '/api/meta') {
        return mockFetchResponse({ runId: OLD_RUN });
      }
      if (path === '/api/run' && input instanceof Request && input.method === 'POST') {
        throw new Error('should not POST when stored run is running');
      }
      throw new Error(`unexpected fetch: ${path}`);
    });

    const promise = runProgressiveDashboard({});
    await vi.runAllTimersAsync();
    const result = await promise;

    expect(result.runId).toBe(NEW_RUN);
    expect(result.finalStatus.status).toBe('done');
    expect(fetchMock.mock.calls.some(([u]) => urlPath(u) === '/api/meta')).toBe(
      false,
    );
    expect(
      fetchMock.mock.calls.some(
        ([u, init]) => urlPath(u) === '/api/run' && init?.method === 'POST',
      ),
    ).toBe(false);
  });
});
