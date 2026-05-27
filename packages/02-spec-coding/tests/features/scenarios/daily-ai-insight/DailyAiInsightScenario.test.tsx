import { render, screen, waitFor } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { DailyAiInsightScenario } from '../../../../src/features/scenarios/daily-ai-insight/DailyAiInsightScenario';
import { hasValidOutput } from '../../../../src/features/scenarios/daily-ai-insight/api/dailyInsightClient';
import { isDailyApiAvailable } from '../../../helpers/dailyApiIntegration';

describe('DailyAiInsightScenario (integration)', () => {
  let apiUp = false;
  let outputReady = false;

  beforeAll(async () => {
    apiUp = await isDailyApiAvailable();
    if (apiUp) outputReady = await hasValidOutput();
  });

  it('renders dashboard from real API when output exists', async ({ skip }) => {
    if (!apiUp || !outputReady) skip();

    render(<DailyAiInsightScenario />);

    await waitFor(
      () => {
        expect(screen.getByText(/结构化结果/)).toBeInTheDocument();
      },
      { timeout: 15_000 },
    );
    expect(
      screen.getByRole('heading', { level: 2, name: '分析日报' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/今日 AI 领域主要热点/)).toBeInTheDocument();
  });
});
