import type { StructuredNewsItem } from '../types';
import './StructuredList.css';

type StructuredListProps = {
  items: StructuredNewsItem[];
  /** 与 structured.meta.itemCount 一致，用于标题展示条数 */
  itemCount: number;
};

/** 左侧：单条 extract 结果（情感、话题、一行摘要） */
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
              <span className="daily-insight__structured-id">{item.id}</span>
              <span className={`daily-insight__sentiment daily-insight__sentiment--${item.sentiment}`}>
                {item.sentiment}
              </span>
            </div>
            <p className="daily-insight__structured-summary">{item.oneLineSummary}</p>
            <div className="daily-insight__topics">
              {item.topics.map((t) => (
                <span key={t} className="daily-insight__topic-tag">
                  {t}
                </span>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
