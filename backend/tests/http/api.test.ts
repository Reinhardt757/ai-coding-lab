import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../../http/app.js';
import { resetIdle, setRunning } from '../../http/runState.js';

describe('HTTP API', () => {
  beforeEach(() => {
    resetIdle();
  });

  it('GET /api/health returns ok', async () => {
    const res = await app.request('/api/health');
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean };
    expect(body.ok).toBe(true);
  });

  it('GET /api/meta returns 200 when demo run exists', async () => {
    const res = await app.request('/api/meta');
    if (res.status === 404) return;
    expect(res.status).toBe(200);
    const body = (await res.json()) as { runId: string };
    expect(body.runId).toBeTruthy();
  });

  it('GET /api/structured requires runId query', async () => {
    const res = await app.request('/api/structured');
    expect(res.status).toBe(400);
  });

  it('GET /api/structured returns items when demo run exists', async () => {
    const metaRes = await app.request('/api/meta');
    if (metaRes.status === 404) return;
    const meta = (await metaRes.json()) as { runId: string };
    const res = await app.request(
      `/api/structured?runId=${encodeURIComponent(meta.runId)}`,
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as { items: unknown[] };
    expect(body.items.length).toBeGreaterThan(0);
  });

  it('GET /api/report returns structured JSON when report.json exists', async () => {
    const metaRes = await app.request('/api/meta');
    if (metaRes.status === 404) return;
    const meta = (await metaRes.json()) as { runId: string };
    const res = await app.request(
      `/api/report?runId=${encodeURIComponent(meta.runId)}`,
    );
    if (res.status === 404) return;
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      runId: string;
      hotspots: unknown[];
      risksEmpty: boolean;
    };
    expect(body.runId).toBeTruthy();
    expect(Array.isArray(body.hotspots)).toBe(true);
    expect('markdown' in body).toBe(false);
  });

  it('GET /api/run/status requires runId', async () => {
    const res = await app.request('/api/run/status');
    expect(res.status).toBe(400);
  });

  it('POST /api/run returns 409 with active runId when already running', async () => {
    setRunning('existing-run');
    const res = await app.request('/api/run', { method: 'POST' });
    expect(res.status).toBe(409);
    const body = (await res.json()) as { runId?: string };
    expect(body.runId).toBe('existing-run');
  });
});
