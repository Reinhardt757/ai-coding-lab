import { beforeAll, describe, expect, it } from 'vitest';
import {
  fetchDashboard,
  fetchHealth,
  fetchRunStatus,
  startOrResumeDailyRun,
} from '../../../../src/features/scenarios/daily-ai-insight/api/dailyInsightClient';
import {
  isDailyApiAvailable,
  isDailyOutputReady,
} from '../../../helpers/dailyApiIntegration';
import { fetchMeta } from '../../../../src/features/scenarios/daily-ai-insight/api/dailyInsightClient';

describe('dailyInsightClient (integration)', () => {
  let apiUp = false;

  beforeAll(async () => {
    apiUp = await isDailyApiAvailable();
  });

  it('reaches backend health', async ({ skip }) => {
    if (!apiUp) skip();
    const health = await fetchHealth();
    expect(health.ok).toBe(true);
  });

  it('reads run status for latest run', async ({ skip }) => {
    if (!apiUp) skip();
    if (!(await isDailyOutputReady())) skip();
    const meta = await fetchMeta();
    const status = await fetchRunStatus(meta.runId);
    expect(['done', 'running', 'failed']).toContain(status.status);
  });

  it('loads dashboard when output exists on disk', async ({ skip }) => {
    if (!apiUp) skip();
    if (!(await isDailyOutputReady())) skip();
    const meta = await fetchMeta();
    const data = await fetchDashboard(meta.runId);
    expect(data.structured.items.length).toBeGreaterThan(0);
    expect(data.report.hotspots.length).toBeGreaterThan(0);
  });

  it('startOrResumeDailyRun returns dashboard without forcing regenerate', async ({
    skip,
  }) => {
    if (!apiUp) skip();
    if (!(await isDailyOutputReady())) skip();
    const data = await startOrResumeDailyRun();
    expect(data.structured.items.length).toBeGreaterThan(0);
    expect(data.charts.topicDistribution.length).toBeGreaterThan(0);
  });
});
