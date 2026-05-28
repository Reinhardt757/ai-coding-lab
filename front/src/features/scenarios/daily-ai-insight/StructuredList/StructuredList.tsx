import { useEffect, useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { StructuredNewsItem } from '../types';
import './StructuredList.css';

/**
 * 与 CSS `--structured-row-height` 一致（5.5rem ≈ 88px），仅用于虚拟列表滚动高度计算。
 */
const STRUCTURED_ROW_HEIGHT_PX = 88;

type StructuredListProps = {
  items: StructuredNewsItem[];
  /** 全量条数（meta.itemCount） */
  totalCount: number;
  filterLabel?: string;
  onClearFilter?: () => void;
};

function StructuredTableRow({ item }: { item: StructuredNewsItem }) {
  return (
    <>
      <div
        className="daily-insight__structured-cell daily-insight__structured-cell--title"
        role="cell"
      >
        <span className="daily-insight__structured-title">{item.title}</span>
      </div>
      <div
        className="daily-insight__structured-cell daily-insight__structured-cell--summary"
        role="cell"
      >
        {item.oneLineSummary}
      </div>
      <div
        className="daily-insight__structured-cell daily-insight__structured-cell--topics"
        role="cell"
      >
        <div className="daily-insight__topics">
          {item.topics.map((topicLabel) => (
            <span key={topicLabel} className="daily-insight__topic-tag">
              {topicLabel}
            </span>
          ))}
        </div>
      </div>
      <div className="daily-insight__structured-cell" role="cell">
        {item.eventTypeLabel}
      </div>
      <div
        className={`daily-insight__structured-cell daily-insight__sentiment daily-insight__sentiment--${item.sentimentKey}`}
        role="cell"
      >
        {item.sentiment}
      </div>
      <div
        className="daily-insight__structured-cell daily-insight__structured-cell--source"
        role="cell"
      >
        {item.sourceUrl ? (
          <a
            className="daily-insight__source-link"
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            阅读原文
          </a>
        ) : (
          <span className="daily-insight__structured-source-empty" aria-hidden>
            —
          </span>
        )}
      </div>
    </>
  );
}

export function StructuredList({
  items,
  totalCount,
  filterLabel,
  onClearFilter,
}: StructuredListProps) {
  const scrollParentRef = useRef<HTMLDivElement>(null);
  // TanStack Virtual 与 React Compiler 的 memo 规则不兼容，属库限制
  // eslint-disable-next-line react-hooks/incompatible-library -- useVirtualizer
  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollParentRef.current,
    getItemKey: (index) => items[index]?.id ?? index,
    estimateSize: () => STRUCTURED_ROW_HEIGHT_PX,
    overscan: 6,
  });

  useEffect(() => {
    rowVirtualizer.scrollToIndex(0);
  }, [filterLabel, items.length, rowVirtualizer]);

  return (
    <section className="daily-insight__structured" aria-label="结构化新闻列表">
      <div className="daily-insight__structured-header">
        <h2 className="daily-insight__section-title">
          结构化结果（{totalCount} 条）
          {filterLabel ? (
            <span className="daily-insight__structured-filter">
              {' '}
              · 筛选：{filterLabel}（{items.length} 条）
            </span>
          ) : null}
        </h2>
        {filterLabel && onClearFilter ? (
          <button
            type="button"
            className="daily-insight__btn daily-insight__btn--ghost"
            onClick={onClearFilter}
          >
            清除筛选
          </button>
        ) : null}
      </div>
      <div
        ref={scrollParentRef}
        className="daily-insight__structured-scroll"
      >
        {items.length === 0 ? (
          <p className="daily-insight__structured-empty">暂无符合筛选的条目</p>
        ) : (
          <div
            className="daily-insight__structured-table"
            role="table"
            aria-rowcount={items.length}
            aria-colcount={6}
          >
            <div className="daily-insight__structured-table-head" role="row">
              <span role="columnheader">标题</span>
              <span role="columnheader">摘要</span>
              <span role="columnheader">话题</span>
              <span role="columnheader">类型</span>
              <span role="columnheader">情感</span>
              <span role="columnheader">原文</span>
            </div>
            <div
              className="daily-insight__structured-virtual-inner"
              role="rowgroup"
              style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
            >
              {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                const item = items[virtualRow.index];
                return (
                  <div
                    key={item.id}
                    role="row"
                    data-index={virtualRow.index}
                    className={[
                      'daily-insight__structured-table-row',
                      'daily-insight__structured-table-row--virtual',
                      virtualRow.index % 2 === 1
                        ? 'daily-insight__structured-table-row--alt'
                        : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    style={{
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                  >
                    <StructuredTableRow item={item} />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
