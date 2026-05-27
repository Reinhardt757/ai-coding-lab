import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../../server/app.js';
import { resetIdle, setRunning } from '../../server/runState.js';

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

  it('GET /api/meta returns 200 when output exists', async () => {
    const res = await app.request('/api/meta');
    if (res.status === 404) {
      // 仓库无 output 样例时跳过；runPipeline.test 会生成
      return;
    }
    expect(res.status).toBe(200);
    const body = (await res.json()) as { runId: string };
    expect(body.runId).toBeTruthy();
  });

  it('GET /api/structured returns items when output exists', async () => {
    const res = await app.request('/api/structured');
    if (res.status === 404) return;
    const body = (await res.json()) as { items: unknown[] };
    expect(body.items.length).toBeGreaterThan(0);
  });

  it('POST /api/run returns 409 when pipeline already running', async () => {
    setRunning('existing-run');
    const res = await app.request('/api/run', { method: 'POST' });
    expect(res.status).toBe(409);
  });
});
