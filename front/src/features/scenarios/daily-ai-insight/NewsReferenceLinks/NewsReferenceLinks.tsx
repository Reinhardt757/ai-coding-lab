import type { NewsReference } from '../types';
import './NewsReferenceLinks.css';

type NewsReferenceLinksProps = {
  /** 行内前缀，如「相关:」「依据:」 */
  prefix: string;
  items: NewsReference[];
};

/** 日报证据链：标题 + 可选「阅读原文」 */
export function NewsReferenceLinks({ prefix, items }: NewsReferenceLinksProps) {
  if (items.length === 0) return null;

  return (
    <span className="daily-insight__report-evidence">
      （{prefix}:{' '}
      {items.map((item, index) => (
        <span key={`${item.title}-${index}`}>
          {index > 0 ? '、' : ''}
          {item.title}
          {item.sourceUrl ? (
            <>
              {' · '}
              <a
                className="daily-insight__source-link"
                href={item.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                阅读原文
              </a>
            </>
          ) : null}
        </span>
      ))}
      ）
    </span>
  );
}
