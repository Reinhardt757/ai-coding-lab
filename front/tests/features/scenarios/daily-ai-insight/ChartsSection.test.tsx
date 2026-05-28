import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChartsSection } from '../../../../src/features/scenarios/daily-ai-insight/ChartsSection/ChartsSection';

describe('ChartsSection', () => {
  it('renders topic and event type charts', () => {
    render(
      <ChartsSection
        charts={{
          topicDistribution: [
            { label: '大模型', count: 3 },
            { label: '政策', count: 1 },
          ],
          eventTypeDistribution: [
            { label: '发布', count: 2 },
            { label: '监管', count: 1 },
          ],
        }}
      />,
    );
    expect(screen.getByText('话题分布')).toBeInTheDocument();
    expect(screen.getByText('事件类型分布')).toBeInTheDocument();
    expect(screen.getByText('大模型')).toBeInTheDocument();
    expect(screen.getByText('发布')).toBeInTheDocument();
  });
});
