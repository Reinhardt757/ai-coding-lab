import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChartsSection } from '../../../../src/features/scenarios/daily-ai-insight/ChartsSection/ChartsSection';

describe('ChartsSection', () => {
  it('renders topic and sentiment charts', () => {
    render(
      <ChartsSection
        charts={{
          topicDistribution: [
            { label: '大模型', count: 3 },
            { label: '政策', count: 1 },
          ],
          sentimentBreakdown: [
            { label: '正面', count: 2 },
            { label: '中性', count: 2 },
          ],
        }}
      />,
    );
    expect(screen.getByText('话题分布')).toBeInTheDocument();
    expect(screen.getByText('情感分布')).toBeInTheDocument();
    expect(screen.getByText('大模型')).toBeInTheDocument();
    expect(screen.getByText('正面')).toBeInTheDocument();
  });
});
