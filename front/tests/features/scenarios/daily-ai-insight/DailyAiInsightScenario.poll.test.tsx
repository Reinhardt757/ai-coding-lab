import { render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DailyAiInsightScenario } from '../../../../src/features/scenarios/daily-ai-insight/DailyAiInsightScenario';
import type { RunStatusResponse } from '../../../../src/features/scenarios/daily-ai-insight/types';

const runProgressiveDashboard = vi.fn();

vi.mock(
  '../../../../src/features/scenarios/daily-ai-insight/api/dailyInsightClient',
  () => ({
    runProgressiveDashboard: (...args: unknown[]) =>
      runProgressiveDashboard(...args),
  }),
);

const emptyReport = {
  runId: 'r1',
  generatedAt: '',
  hotspots: [],
  deepDives: [],
  trends: [],
  risksOrOpportunities: [],
  risksEmpty: true,
};

describe('DailyAiInsightScenario polling UI', () => {
  beforeEach(() => {
    runProgressiveDashboard.mockReset();
  });

  it('shows extract progress inside structured section', async () => {
    runProgressiveDashboard.mockImplementation(
      async (opts?: {
        onRunStatus?: (s: RunStatusResponse) => void;
        onStructured?: (data: unknown) => void;
        onCharts?: (data: unknown) => void;
        onReport?: (data: unknown) => void;
      }) => {
        opts?.onRunStatus?.({
          status: 'running',
          progress: { phase: 'extract', current: 2, total: 10 },
        });
        await new Promise((r) => setTimeout(r, 20));
        opts?.onStructured?.({
          items: [
            {
              id: 'a1',
              title: 'Test',
              topics: ['产品'],
              entities: [],
              sentiment: '中性',
              sentimentKey: 'neutral',
              eventType: 'other',
              oneLineSummary: '摘要',
              keyClaims: [],
              confidence: 0.9,
            },
          ],
          meta: { runId: 'r1', itemCount: 1, generatedAt: '' },
        });
        opts?.onRunStatus?.({ status: 'done', runId: 'r1' });
        opts?.onCharts?.({ topicDistribution: [], eventTypeDistribution: [] });
        opts?.onReport?.(emptyReport);
        return { runId: 'r1', finalStatus: { status: 'done', runId: 'r1' } };
      },
    );

    render(<DailyAiInsightScenario />);

    await waitFor(() => {
      expect(
        screen.getByText(/结构化抽取 · 已处理 2\/10 条/),
      ).toBeInTheDocument();
      expect(screen.queryByText(/共 2 步/)).not.toBeInTheDocument();
      expect(screen.queryByText(/状态：进行中/)).not.toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByText(/结构化结果（1 条）/)).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: '分析日报' })).toBeInTheDocument();
    });
  });
});
