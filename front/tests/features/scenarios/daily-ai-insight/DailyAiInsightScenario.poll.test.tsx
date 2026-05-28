import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DailyAiInsightScenario } from '../../../../src/features/scenarios/daily-ai-insight/DailyAiInsightScenario';

const startOrResumeDailyRun = vi.fn();

vi.mock(
  '../../../../src/features/scenarios/daily-ai-insight/api/dailyInsightClient',
  () => ({
    startOrResumeDailyRun: (...args: unknown[]) => startOrResumeDailyRun(...args),
  }),
);

describe('DailyAiInsightScenario polling UI', () => {
  beforeEach(() => {
    startOrResumeDailyRun.mockReset();
  });

  it('shows step bar and progress text while pipeline runs', async () => {
    startOrResumeDailyRun.mockImplementation(
      async (opts?: {
        onProgress?: (s: {
          status: string;
          progress?: { phase: string; current: number; total: number };
        }) => void;
      }) => {
        opts?.onProgress?.({
          status: 'running',
          progress: { phase: 'extract', current: 2, total: 10 },
        });
        await new Promise((r) => setTimeout(r, 50));
        opts?.onProgress?.({ status: 'done' });
        await new Promise((r) => setTimeout(r, 50));
        return {
          structured: { items: [], meta: { runId: 'r1', itemCount: 0, generatedAt: '' } },
          charts: { topicDistribution: [], sentimentBreakdown: [] },
          report: {
            runId: 'r1',
            generatedAt: '',
            hotspots: [],
            deepDives: [],
            trends: [],
            risksOrOpportunities: [],
            risksEmpty: true,
          },
        };
      },
    );

    render(<DailyAiInsightScenario />);

    await waitFor(() => {
      expect(screen.getByText(/共 2 步/)).toBeInTheDocument();
      expect(screen.getByText(/结构化抽取/)).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText(/结构化结果/)).toBeInTheDocument();
    });
  });
});
