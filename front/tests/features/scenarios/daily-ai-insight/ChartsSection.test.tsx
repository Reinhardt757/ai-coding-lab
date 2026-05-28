import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ChartsSection } from '../../../../src/features/scenarios/daily-ai-insight/ChartsSection/ChartsSection';

vi.mock('echarts-for-react', () => ({
  default: ({
    onEvents,
  }: {
    onEvents?: { click?: (params: { name: string }) => void };
  }) => (
    <div data-testid="mock-echart">
      <button
        type="button"
        onClick={() => onEvents?.click?.({ name: '大模型' })}
      >
        mock-bar-大模型
      </button>
    </div>
  ),
}));

describe('ChartsSection', () => {
  it('renders chart titles and triggers filter on mock click', async () => {
    const user = await import('@testing-library/user-event').then((m) =>
      m.default.setup(),
    );
    const onFilterChange = vi.fn();
    render(
      <ChartsSection
        charts={{
          topicDistribution: [{ label: '大模型', count: 3 }],
          eventTypeDistribution: [{ label: '发布', count: 2 }],
        }}
        activeFilter={null}
        onFilterChange={onFilterChange}
      />,
    );
    expect(screen.getByText('话题分布')).toBeInTheDocument();
    expect(screen.getByText('事件类型分布')).toBeInTheDocument();
    const mockBars = screen.getAllByText('mock-bar-大模型');
    await user.click(mockBars[0]!);
    expect(onFilterChange).toHaveBeenCalledWith({
      dimension: 'topic',
      label: '大模型',
    });
  });
});
