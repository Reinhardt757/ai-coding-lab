import { ReportCard } from '../ReportCard/ReportCard';
import { ReportDashboardHeader } from '../ReportDashboardHeader/ReportDashboardHeader';
import { ReportEvidenceList } from '../ReportEvidenceList/ReportEvidenceList';
import { ReportRow } from '../ReportRow/ReportRow';
import type { ReportView } from '../types';
import './ReportSection.css';

type ReportSectionProps = {
  report: ReportView;
};

function relatedCountLabel(count: number): string {
  return count > 0 ? `相关 ${count} 条` : '';
}

/** 展示 GET /api/report：hero 双列 + 趋势 2×2 + 风险通栏 */
export function ReportSection({ report }: ReportSectionProps) {
  return (
    <section className="daily-insight__report" aria-label="分析日报">
      <div className="daily-insight__report-grid">
        <div className="daily-insight__report-grid-header">
          <ReportDashboardHeader report={report} />
        </div>

        <div className="daily-insight__report-grid-hero">
          <ReportCard title="今日 AI 领域主要热点" variant="hotspot">
            {report.hotspots.map((hotspot, index) => (
              <ReportRow
                key={hotspot.title}
                title={hotspot.title}
                rank={index + 1}
                impactLevel={hotspot.impactLevel}
                meta={
                  hotspot.relatedNews.length > 0
                    ? relatedCountLabel(hotspot.relatedNews.length)
                    : undefined
                }
                footer={
                  <ReportEvidenceList
                    prefix="相关来源"
                    items={hotspot.relatedNews}
                  />
                }
              >
                <p>{hotspot.summary}</p>
              </ReportRow>
            ))}
          </ReportCard>

          <ReportCard title="重要事件深度总结" variant="deep">
            {report.deepDives.map((dive) => (
              <ReportRow
                key={dive.title}
                title={dive.title}
                impactLevel={dive.impactLevel}
                footer={
                  <ReportEvidenceList
                    prefix="相关来源"
                    items={dive.relatedNews}
                  />
                }
              >
                <p className="daily-insight__report-field-label">背景</p>
                <p>{dive.background}</p>
                <p className="daily-insight__report-field-label">影响</p>
                <p>{dive.impactAnalysis}</p>
              </ReportRow>
            ))}
          </ReportCard>
        </div>

        <div className="daily-insight__report-grid-trends">
          <ReportCard title="趋势判断" variant="trend">
            <div className="daily-insight__report-trend-grid">
              {report.trends.map((trend) => (
                <ReportRow
                  key={trend.dimension}
                  title={trend.dimensionLabel}
                  meta={
                    trend.evidenceNews.length > 0
                      ? `依据 ${trend.evidenceNews.length} 条`
                      : undefined
                  }
                  footer={
                    <ReportEvidenceList
                      prefix="依据来源"
                      items={trend.evidenceNews}
                    />
                  }
                >
                  <p>{trend.insight}</p>
                </ReportRow>
              ))}
            </div>
          </ReportCard>
        </div>

        <div className="daily-insight__report-grid-risk">
          <ReportCard title="风险与机会提示" variant="risk">
            {report.risksEmpty ? (
              <div className="daily-insight__report-empty" role="status">
                <span className="daily-insight__report-empty-icon" aria-hidden>
                  —
                </span>
                <p>本期暂无显著风险/机会信号</p>
              </div>
            ) : (
              report.risksOrOpportunities.map((item, index) => (
                <ReportRow
                  key={`${item.type}-${index}`}
                  title={item.typeLabel}
                  variant={item.type}
                  footer={
                    <ReportEvidenceList
                      prefix="依据来源"
                      items={item.evidenceNews}
                    />
                  }
                >
                  <p>{item.description}</p>
                </ReportRow>
              ))
            )}
          </ReportCard>
        </div>
      </div>
    </section>
  );
}
