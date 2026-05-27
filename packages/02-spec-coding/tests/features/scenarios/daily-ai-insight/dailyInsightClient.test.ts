import { beforeAll, describe, expect, it } from 'vitest';
import {
  fetchDashboard,
  fetchHealth,
  fetchRunStatus,
  hasValidOutput,
  startOrResumeDailyRun,
} from '../../../../src/features/scenarios/daily-ai-insight/api/dailyInsightClient';
import { isDailyApiAvailable } from '../../../helpers/dailyApiIntegration';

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

  it('reads run status', async ({ skip }) => {
    if (!apiUp) skip();
    const status = await fetchRunStatus();
    expect(['idle', 'running', 'done', 'failed']).toContain(status.status);
  });

  it('loads dashboard when output exists on disk', async ({ skip }) => {
    if (!apiUp) skip();
    if (!(await hasValidOutput())) skip();
    const data = await fetchDashboard();
    expect(data.structured.items.length).toBeGreaterThan(0);
    expect(data.report.markdown.length).toBeGreaterThan(0);
  });

  it('startOrResumeDailyRun returns dashboard without forcing regenerate', async ({
    skip,
  }) => {
    if (!apiUp) skip();
    if (!(await hasValidOutput())) skip();
    const data = await startOrResumeDailyRun();
    expect(data.structured.items.length).toBeGreaterThan(0);
    expect(data.charts.topicDistribution.length).toBeGreaterThan(0);
  });
});
