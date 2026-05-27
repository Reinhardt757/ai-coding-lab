import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StructuredList } from '../../../../src/features/scenarios/daily-ai-insight/StructuredList/StructuredList';

describe('StructuredList', () => {
  it('renders item summary and topics', () => {
    render(
      <StructuredList
        itemCount={1}
        items={[
          {
            id: 'news-1',
            topics: ['model'],
            entities: ['OpenAI'],
            sentiment: 'positive',
            eventType: 'release',
            oneLineSummary: '测试结构化摘要展示',
            keyClaims: ['claim'],
            confidence: 0.9,
          },
        ]}
      />,
    );
    expect(screen.getByText(/结构化结果/)).toBeInTheDocument();
    expect(screen.getByText('测试结构化摘要展示')).toBeInTheDocument();
    expect(screen.getByText('model')).toBeInTheDocument();
  });
});
