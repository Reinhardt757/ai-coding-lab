import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChartsSection } from '../../../../src/features/scenarios/daily-ai-insight/ChartsSection/ChartsSection';

describe('ChartsSection', () => {
  it('renders topic and sentiment charts', () => {
    render(
      <ChartsSection
        charts={{
          topicDistribution: [
            { label: 'model', count: 3 },
            { label: 'policy', count: 1 },
          ],
          sentimentBreakdown: [
            { label: 'positive', count: 2 },
            { label: 'neutral', count: 2 },
          ],
        }}
      />,
    );
    expect(screen.getByText('话题分布')).toBeInTheDocument();
    expect(screen.getByText('情感分布')).toBeInTheDocument();
    expect(screen.getByText('model')).toBeInTheDocument();
    expect(screen.getByText('positive')).toBeInTheDocument();
  });
});
