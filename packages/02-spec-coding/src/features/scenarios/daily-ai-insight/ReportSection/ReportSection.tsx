import './ReportSection.css';

type ReportSectionProps = {
  markdown: string;
};

/**
 * 展示后端 renderReport 生成的四节 Markdown。
 * 按 `## ` 切块对应「热点 / 深度总结 / 趋势 / 风险」；不做完整 MD 解析以控制范围。
 */
export function ReportSection({ markdown }: ReportSectionProps) {
  const sections = markdown.split(/^## /m).filter(Boolean);

  return (
    <section className="daily-insight__report" aria-label="分析日报">
      <h2 className="daily-insight__section-title">分析日报</h2>
      {sections.map((block) => {
        const [heading, ...bodyLines] = block.split('\n');
        const body = bodyLines.join('\n').trim();
        return (
          <article key={heading} className="daily-insight__report-block">
            <h3 className="daily-insight__report-heading">{heading.trim()}</h3>
            <div className="daily-insight__report-body">
              {body.split('\n').map((line, idx) => (
                <p key={`${heading}-${idx}`}>{line}</p>
              ))}
            </div>
          </article>
        );
      })}
    </section>
  );
}
