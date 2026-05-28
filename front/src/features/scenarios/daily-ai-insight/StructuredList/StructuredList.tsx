import { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { StructuredNewsItem } from '../types';
import './StructuredList.css';

/** 单条卡片预估高度，供虚拟列表 measure 初值 */
const ESTIMATED_ROW_HEIGHT_PX = 152;

type StructuredListProps = {
  items: StructuredNewsItem[];
  /** 与 structured.meta.itemCount 一致，用于标题展示条数 */
  itemCount: number;
};

/** 左侧：虚拟滚动结构化列表（固定视口高度，便于大数据扩展） */
export function StructuredList({ items, itemCount }: StructuredListProps) {
  const scrollParentRef = useRef<HTMLDivElement>(null);
  // TanStack Virtual 与 React Compiler 的 memo 规则不兼容，属库限制
  // eslint-disable-next-line react-hooks/incompatible-library -- useVirtualizer
  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollParentRef.current,
    estimateSize: () => ESTIMATED_ROW_HEIGHT_PX,
    overscan: 4,
  });

  return (
    <section className="daily-insight__structured" aria-label="结构化新闻列表">
      <h2 className="daily-insight__section-title">
        结构化结果（{itemCount} 条）
      </h2>
      <div
        ref={scrollParentRef}
        className="daily-insight__structured-scroll"
        role="list"
      >
        <div
          className="daily-insight__structured-virtual-inner"
          style={{ height: `${rowVirtualizer.getTotalSize()}px` }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const item = items[virtualRow.index];
            return (
              <article
                key={item.id}
                role="listitem"
                className="daily-insight__structured-item daily-insight__structured-item--virtual"
                style={{
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <div className="daily-insight__structured-meta">
                  <div className="daily-insight__structured-heading">
                    <h3 className="daily-insight__structured-title">
                      {item.title}
                    </h3>
                    {item.sourceUrl ? (
                      <a
                        className="daily-insight__source-link"
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        阅读原文
                      </a>
                    ) : null}
                  </div>
                  <span
                    className={`daily-insight__sentiment daily-insight__sentiment--${item.sentimentKey}`}
                  >
                    {item.sentiment}
                  </span>
                </div>
                <p className="daily-insight__structured-summary">
                  {item.oneLineSummary}
                </p>
                <div className="daily-insight__topics">
                  {item.topics.map((topicLabel) => (
                    <span
                      key={topicLabel}
                      className="daily-insight__topic-tag"
                    >
                      {topicLabel}
                    </span>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
