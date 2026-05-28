import './SectionPlaceholder.css';

type SectionPlaceholderProps = {
  title: string;
  message: string;
  /** 结构化区：标题下 extract 进度行 */
  progressHint?: string;
  tone?: 'pending' | 'loading';
};

/** 区块数据尚未就绪时的占位（渐进加载） */
export function SectionPlaceholder({
  title,
  message,
  progressHint,
  tone = 'loading',
}: SectionPlaceholderProps) {
  return (
    <section
      className={[
        'daily-insight__section-placeholder',
        tone === 'pending' ? 'daily-insight__section-placeholder--pending' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      aria-busy={tone === 'loading' ? true : undefined}
    >
      <h2 className="daily-insight__section-title">{title}</h2>
      {progressHint ? (
        <p className="daily-insight__structured-progress">{progressHint}</p>
      ) : null}
      {message ? (
        <p className="daily-insight__section-placeholder-message">{message}</p>
      ) : null}
    </section>
  );
}
