import { NewsReferenceLinks } from '../NewsReferenceLinks/NewsReferenceLinks';
import { ReportCard } from '../ReportCard/ReportCard';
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

/** 展示 GET /api/report：四节结构化日报（无附加图表） */
export function ReportSection({ report }: ReportSectionProps) {
  return (
    <section className="daily-insight__report" aria-label="分析日报">
      <ReportCard title="今日 AI 领域主要热点">
        {report.hotspots.map((hotspot, index) => (
          <p key={hotspot.title}>
            <strong>
              {index + 1}. {hotspot.title}
            </strong>
            {' — '}
            {hotspot.summary}
            <NewsReferenceLinks prefix="相关" items={hotspot.relatedNews} />
          </p>
        ))}
      </ReportCard>

      <ReportCard title="重要事件深度总结">
        <div className="daily-insight__report-entries">
          {report.deepDives.map((dive) => (
            <article
              key={dive.title}
              className="daily-insight__report-entry"
            >
              <h4 className="daily-insight__report-entry-title">{dive.title}</h4>
              <p className="daily-insight__report-deep-label">
                <strong>背景</strong>
              </p>
              <p>{dive.background}</p>
              <p className="daily-insight__report-deep-label">
                <strong>影响</strong>
              </p>
              <p>{dive.impactAnalysis}</p>
              <NewsReferenceLinks prefix="相关" items={dive.relatedNews} />
              {dive.impactLevel ? (
                <p className="daily-insight__report-meta">
                  影响程度：{IMPACT_LABEL[dive.impactLevel]}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      </ReportCard>

      <ReportCard title="趋势判断">
        <div className="daily-insight__report-entries">
          {report.trends.map((trend) => (
            <article
              key={trend.dimension}
              className="daily-insight__report-entry"
            >
              <p>
                <strong>{trend.dimensionLabel}</strong>：{trend.insight}
                <NewsReferenceLinks prefix="依据" items={trend.evidenceNews} />
              </p>
            </article>
          ))}
        </div>
      </ReportCard>

      <ReportCard title="风险与机会提示">
        {report.risksEmpty ? (
          <p>本期暂无显著风险/机会信号</p>
        ) : (
          <div className="daily-insight__report-entries">
            {report.risksOrOpportunities.map((item, index) => (
              <article
                key={`${item.type}-${index}`}
                className="daily-insight__report-entry"
              >
                <p>
                  <strong>{item.typeLabel}</strong>：{item.description}
                  <NewsReferenceLinks prefix="依据" items={item.evidenceNews} />
                </p>
              </article>
            ))}
          </div>
        )}
      </ReportCard>
    </section>
  );
}
