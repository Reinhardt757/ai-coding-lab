import type { ReportView } from '../types';
import './ReportSection.css';

type ReportSectionProps = {
  report: ReportView;
};

const IMPACT_LABEL: Record<NonNullable<ReportView['hotspots'][0]['impactLevel']>, string> = {
  high: '高',
  medium: '中',
  low: '低',
};

/**
 * 展示 GET /api/report 返回的四节结构化日报（热点 / 深度 / 趋势 / 风险）。
 */
export function ReportSection({ report }: ReportSectionProps) {
  return (
    <section className="daily-insight__report" aria-label="分析日报">
      <h2 className="daily-insight__section-title">分析日报</h2>

      <article className="daily-insight__report-block">
        <h3 className="daily-insight__report-heading">今日 AI 领域主要热点</h3>
        <div className="daily-insight__report-body">
          {report.hotspots.map((hotspot, index) => (
            <p key={hotspot.title}>
              <strong>
                {index + 1}. {hotspot.title}
              </strong>
              {' — '}
              {hotspot.summary}
              {hotspot.relatedTitles.length > 0 && (
                <span className="daily-insight__report-evidence">
                  （相关: {hotspot.relatedTitles.join('、')}）
                </span>
              )}
            </p>
          ))}
        </div>
      </article>

      <article className="daily-insight__report-block">
        <h3 className="daily-insight__report-heading">重要事件深度总结</h3>
        <div className="daily-insight__report-body">
          {report.deepDives.map((dive) => (
            <div key={dive.title} className="daily-insight__report-deep-dive">
              <h4 className="daily-insight__report-subheading">{dive.title}</h4>
              <p>{dive.summary}</p>
              {dive.impactLevel && (
                <p className="daily-insight__report-meta">
                  影响程度：{IMPACT_LABEL[dive.impactLevel]}
                </p>
              )}
            </div>
          ))}
        </div>
      </article>

      <article className="daily-insight__report-block">
        <h3 className="daily-insight__report-heading">趋势判断</h3>
        <div className="daily-insight__report-body">
          {report.trends.map((trend) => (
            <p key={trend.dimension}>
              <strong>{trend.dimensionLabel}</strong>：{trend.insight}
              {trend.evidenceTitles.length > 0 && (
                <span className="daily-insight__report-evidence">
                  （依据: {trend.evidenceTitles.join('、')}）
                </span>
              )}
            </p>
          ))}
        </div>
      </article>

      <article className="daily-insight__report-block">
        <h3 className="daily-insight__report-heading">风险与机会提示</h3>
        <div className="daily-insight__report-body">
          {report.risksEmpty ? (
            <p>本期暂无显著风险/机会信号</p>
          ) : (
            report.risksOrOpportunities.map((item, index) => (
              <p key={`${item.type}-${index}`}>
                <strong>{item.typeLabel}</strong>：{item.description}
                {item.evidenceTitles.length > 0 && (
                  <span className="daily-insight__report-evidence">
                    （依据: {item.evidenceTitles.join('、')}）
                  </span>
                )}
              </p>
            ))
          )}
        </div>
      </article>
    </section>
  );
}
