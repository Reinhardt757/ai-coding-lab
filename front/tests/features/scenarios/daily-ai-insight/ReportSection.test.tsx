import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ReportSection } from '../../../../src/features/scenarios/daily-ai-insight/ReportSection/ReportSection';
import type { ReportView } from '../../../../src/features/scenarios/daily-ai-insight/types';

const report: ReportView = {
  runId: 'test-run',
  generatedAt: '2026-05-27 12:00:00',
  hotspots: [
    {
      title: '热点一',
      summary: '热点摘要',
      relatedTitles: ['相关新闻'],
    },
  ],
  deepDives: [
    {
      title: '热点一',
      summary: '深度内容',
      impactLevel: 'high',
    },
  ],
  trends: [
    {
      dimension: 'technology',
      dimensionLabel: '技术',
      insight: '趋势说明',
      evidenceTitles: ['依据新闻'],
    },
  ],
  risksOrOpportunities: [],
  risksEmpty: true,
};

describe('ReportSection', () => {
  it('renders four report section headings', () => {
    render(<ReportSection report={report} />);
    expect(screen.getByText('今日 AI 领域主要热点')).toBeInTheDocument();
    expect(screen.getByText('重要事件深度总结')).toBeInTheDocument();
    expect(screen.getByText('趋势判断')).toBeInTheDocument();
    expect(screen.getByText('风险与机会提示')).toBeInTheDocument();
  });

  it('shows empty risks fallback when risksEmpty', () => {
    render(<ReportSection report={report} />);
    expect(
      screen.getByText('本期暂无显著风险/机会信号'),
    ).toBeInTheDocument();
  });

  it('renders dimension label and evidence titles', () => {
    render(<ReportSection report={report} />);
    expect(screen.getByText('技术').tagName).toBe('STRONG');
    expect(screen.getByText(/依据: 依据新闻/)).toBeInTheDocument();
  });
});
