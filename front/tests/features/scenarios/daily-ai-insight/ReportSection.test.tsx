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
      relatedNews: [
        { title: '相关新闻', sourceUrl: 'https://example.com/news' },
      ],
    },
  ],
  deepDives: [
    {
      title: '热点一',
      background: '深度背景段落内容',
      impactAnalysis: '深度影响分析段落内容',
      relatedNews: [{ title: '相关新闻' }],
      impactLevel: 'high',
    },
  ],
  trends: [
    {
      dimension: 'technology',
      dimensionLabel: '技术',
      insight: '趋势说明',
      evidenceNews: [{ title: '依据新闻' }],
    },
  ],
  risksOrOpportunities: [],
  risksEmpty: true,
};

describe('ReportSection', () => {
  it('renders four report section headings without overview charts', () => {
    render(<ReportSection report={report} />);
    expect(screen.queryByText(/今日数据概览/)).not.toBeInTheDocument();
    expect(screen.getByText('今日 AI 领域主要热点')).toBeInTheDocument();
    expect(screen.getByText('重要事件深度总结')).toBeInTheDocument();
    expect(screen.getByText('趋势判断')).toBeInTheDocument();
    expect(screen.getByText('风险与机会提示')).toBeInTheDocument();
  });

  it('renders entry cards for deep dive and trend', () => {
    render(<ReportSection report={report} />);
    expect(screen.getByText('深度背景段落内容')).toBeInTheDocument();
    expect(document.querySelectorAll('.daily-insight__report-entry').length).toBeGreaterThanOrEqual(2);
  });

  it('renders read-original links when sourceUrl is present', () => {
    render(<ReportSection report={report} />);
    const readLinks = screen.getAllByRole('link', { name: '阅读原文' });
    expect(readLinks.length).toBeGreaterThanOrEqual(1);
    expect(readLinks[0]).toHaveAttribute('href', 'https://example.com/news');
  });
});
