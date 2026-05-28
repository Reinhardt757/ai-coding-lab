import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StructuredList } from '../../../../src/features/scenarios/daily-ai-insight/StructuredList/StructuredList';

const ROW_HEIGHT_PX = 64;

vi.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: ({ count }: { count: number }) => ({
    getTotalSize: () => count * ROW_HEIGHT_PX,
    getVirtualItems: () =>
      Array.from({ length: count }, (_, index) => ({
        index,
        start: index * ROW_HEIGHT_PX,
        size: ROW_HEIGHT_PX,
        key: index,
      })),
    measureElement: vi.fn(),
    scrollToIndex: vi.fn(),
  }),
}));

describe('StructuredList', () => {
  it('renders table headers, title, summary and Chinese labels', () => {
    render(
      <StructuredList
        totalCount={1}
        items={[
          {
            id: 'news-1',
            title: 'Sample News Title',
            sourceUrl: 'https://example.com/article',
            topics: ['大模型'],
            entities: ['OpenAI'],
            sentiment: '正面',
            sentimentKey: 'positive',
            eventType: 'release',
            eventTypeLabel: '发布',
            oneLineSummary: '测试结构化摘要展示',
            keyClaims: ['claim'],
            confidence: 0.9,
          },
        ]}
      />,
    );
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: '标题' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: '类型' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: '原文' })).toBeInTheDocument();
    expect(screen.getByText(/结构化结果/)).toBeInTheDocument();
    expect(screen.getByText('发布')).toBeInTheDocument();
    expect(screen.getByText('Sample News Title')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '阅读原文' })).toHaveAttribute(
      'href',
      'https://example.com/article',
    );
    expect(screen.getByText('测试结构化摘要展示')).toBeInTheDocument();
    expect(screen.getByText('大模型')).toBeInTheDocument();
    expect(screen.getByText('正面')).toBeInTheDocument();
    expect(screen.queryByText('news-1')).not.toBeInTheDocument();
  });
});
