import type { StructuredNewsItem } from '../types';
import './StructuredList.css';

type StructuredListProps = {
  items: StructuredNewsItem[];
  /** 与 structured.meta.itemCount 一致，用于标题展示条数 */
  itemCount: number;
};

/** 左侧：单条结构化结果（标题、摘要、中文话题与情感，由 API enrich） */
export function StructuredList({ items, itemCount }: StructuredListProps) {
  return (
    <section className="daily-insight__structured" aria-label="结构化新闻列表">
      <h2 className="daily-insight__section-title">
        结构化结果（{itemCount} 条）
      </h2>
      <ul className="daily-insight__structured-list">
        {items.map((item) => (
          <li key={item.id} className="daily-insight__structured-item">
            <div className="daily-insight__structured-meta">
              <h3 className="daily-insight__structured-title">{item.title}</h3>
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
                <span key={topicLabel} className="daily-insight__topic-tag">
                  {topicLabel}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
