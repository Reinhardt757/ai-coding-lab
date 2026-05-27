import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ReportSection } from '../../../../src/features/scenarios/daily-ai-insight/ReportSection/ReportSection';

const markdown = `# AI 舆情分析日报

## 今日 AI 领域主要热点

1. 热点一

## 重要事件深度总结

深度内容

## 趋势判断

- **技术**：趋势说明

## 风险与机会提示

本期暂无显著风险/机会信号
`;

describe('ReportSection', () => {
  it('renders four report section headings', () => {
    render(<ReportSection markdown={markdown} />);
    expect(screen.getByText('今日 AI 领域主要热点')).toBeInTheDocument();
    expect(screen.getByText('重要事件深度总结')).toBeInTheDocument();
    expect(screen.getByText('趋势判断')).toBeInTheDocument();
    expect(screen.getByText('风险与机会提示')).toBeInTheDocument();
  });
});
