import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it } from 'vitest';
import { DailyAiInsightScenario } from '../../../../src/features/scenarios/daily-ai-insight/DailyAiInsightScenario';
import {
  isDailyApiAvailable,
  isDailyOutputReady,
} from '../../../helpers/dailyApiIntegration';

describe('DailyAiInsightScenario (integration)', () => {
  let apiUp = false;
  let outputReady = false;

  beforeAll(async () => {
    apiUp = await isDailyApiAvailable();
    if (apiUp) outputReady = await isDailyOutputReady();
  });

  it('renders dashboard from real API when output exists', async ({ skip }) => {
    if (!apiUp || !outputReady) skip();

    render(<DailyAiInsightScenario />);

    await waitFor(
      () => {
        expect(screen.getByText(/结构化结果（\d+ 条）/)).toBeInTheDocument();
        expect(screen.getByRole('tab', { name: '分析日报' })).not.toBeDisabled();
      },
      { timeout: 15_000 },
    );

    const user = userEvent.setup();
    await user.click(screen.getByRole('tab', { name: '分析日报' }));

    await waitFor(
      () => {
        expect(screen.getByText(/今日 AI 领域主要热点/)).toBeInTheDocument();
      },
      { timeout: 5_000 },
    );
  });
});
