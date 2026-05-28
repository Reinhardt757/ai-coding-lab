import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

vi.mock('echarts-for-react', () => ({
  default: () => <div data-testid="mock-echart" />,
}));

const emptyReport = {
  runId: 'r1',
  generatedAt: '',
  hotspots: [{ title: 'H', summary: 'S', relatedNews: [] }],
  deepDives: [
    {
      title: 'H',
      background: '背景',
      impactAnalysis: '影响',
      relatedNews: [],
    },
  ],
  trends: [],
  risksOrOpportunities: [],
  risksEmpty: true,
};

describe('DailyAiInsightScenario polling UI', () => {
  beforeEach(() => {
    runProgressiveDashboard.mockReset();
  });

  it('shows tabs, extract progress, and disabled report tab until report ready', async () => {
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
              eventTypeLabel: '其他',
              oneLineSummary: '摘要',
              keyClaims: [],
              confidence: 0.9,
            },
          ],
          meta: { runId: 'r1', itemCount: 1, generatedAt: '' },
        });
        opts?.onCharts?.({
          topicDistribution: [{ label: '产品', count: 1 }],
          eventTypeDistribution: [],
        });

        await new Promise((r) => setTimeout(r, 80));

        opts?.onRunStatus?.({
          status: 'running',
          progress: { phase: 'analyze', current: 1, total: 1 },
        });
        opts?.onReport?.(emptyReport);
        opts?.onRunStatus?.({ status: 'done', runId: 'r1' });
        return { runId: 'r1', finalStatus: { status: 'done', runId: 'r1' } };
      },
    );

    render(<DailyAiInsightScenario />);

    await waitFor(() => {
      expect(
        screen.getByText(/结构化抽取 · 已处理 2\/10 条/),
      ).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByRole('tab', { name: '结构化结果' })).toBeInTheDocument();
      expect(screen.getByText(/结构化结果（1 条）/)).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: '分析日报' })).toBeDisabled();
    });

    expect(
      screen.queryByText(/等待结构化抽取完成后生成/),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/等待聚合分析开始后生成/),
    ).not.toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByRole('tab', { name: '分析日报' })).not.toBeDisabled();
    });

    const user = userEvent.setup();
    await user.click(screen.getByRole('tab', { name: '分析日报' }));

    await waitFor(() => {
      expect(
        screen.getByText('今日 AI 领域主要热点'),
      ).toBeInTheDocument();
    });
  });
});
