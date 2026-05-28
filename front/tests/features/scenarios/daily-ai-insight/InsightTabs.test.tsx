import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { InsightTabs } from '../../../../src/features/scenarios/daily-ai-insight/InsightTabs/InsightTabs';

describe('InsightTabs', () => {
  it('renders disabled tab with title and blocks click', async () => {
    const user = userEvent.setup();
    const onTabChange = vi.fn();
    render(
      <InsightTabs
        activeTab="structured"
        onTabChange={onTabChange}
        tabs={[
          { id: 'structured', label: '结构化结果' },
          {
            id: 'report',
            label: '分析日报',
            disabled: true,
            title: '等待聚合分析',
          },
        ]}
      />,
    );
    const reportTab = screen.getByRole('tab', { name: '分析日报' });
    expect(reportTab).toBeDisabled();
    expect(reportTab).toHaveAttribute('title', '等待聚合分析');
    await user.click(reportTab);
    expect(onTabChange).not.toHaveBeenCalled();
  });

  it('calls onTabChange when enabled tab is clicked', async () => {
    const user = userEvent.setup();
    const onTabChange = vi.fn();
    render(
      <InsightTabs
        activeTab="structured"
        onTabChange={onTabChange}
        tabs={[
          { id: 'structured', label: '结构化结果' },
          { id: 'report', label: '分析日报' },
        ]}
      />,
    );
    await user.click(screen.getByRole('tab', { name: '分析日报' }));
    expect(onTabChange).toHaveBeenCalledWith('report');
  });
});
