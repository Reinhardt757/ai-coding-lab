import type { NewsReference } from '../types';
import './ReportEvidenceList.css';

type ReportEvidenceListProps = {
  prefix: string;
  items: NewsReference[];
};

/** 日报证据链：卡片底部来源列表 */
export function ReportEvidenceList({ prefix, items }: ReportEvidenceListProps) {
  if (items.length === 0) return null;

  return (
    <div className="daily-insight__report-evidence-list">
      <span className="daily-insight__report-evidence-list-label">{prefix}</span>
      <ul className="daily-insight__report-evidence-chips">
        {items.map((item, index) => (
          <li
            key={`${item.title}-${index}`}
            className="daily-insight__report-evidence-chip"
          >
            <span className="daily-insight__report-evidence-chip-title">
              {item.title}
            </span>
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
          </li>
        ))}
      </ul>
    </div>
  );
}
