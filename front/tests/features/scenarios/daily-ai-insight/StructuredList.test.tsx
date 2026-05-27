import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StructuredList } from '../../../../src/features/scenarios/daily-ai-insight/StructuredList/StructuredList';

describe('StructuredList', () => {
  it('renders title, summary and Chinese topic/sentiment labels', () => {
    render(
      <StructuredList
        itemCount={1}
        items={[
          {
            id: 'news-1',
            title: 'Sample News Title',
            topics: ['大模型'],
            entities: ['OpenAI'],
            sentiment: '正面',
            sentimentKey: 'positive',
            eventType: 'release',
            oneLineSummary: '测试结构化摘要展示',
            keyClaims: ['claim'],
            confidence: 0.9,
          },
        ]}
      />,
    );
    expect(screen.getByText(/结构化结果/)).toBeInTheDocument();
    expect(screen.getByText('Sample News Title')).toBeInTheDocument();
    expect(screen.getByText('测试结构化摘要展示')).toBeInTheDocument();
    expect(screen.getByText('大模型')).toBeInTheDocument();
    expect(screen.getByText('正面')).toBeInTheDocument();
    expect(screen.queryByText('news-1')).not.toBeInTheDocument();
  });
});
