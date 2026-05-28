import type { ReportView } from '../types';
import './ReportDashboardHeader.css';

type ReportDashboardHeaderProps = {
  report: ReportView;
};

export function ReportDashboardHeader({ report }: ReportDashboardHeaderProps) {
  const riskKpi = report.risksEmpty
    ? '暂无'
    : String(report.risksOrOpportunities.length);

  return (
    <header className="daily-insight__report-dashboard" aria-label="日报概览">
      <p className="daily-insight__report-dashboard-time">
        生成于 {report.generatedAt}
      </p>
      <dl className="daily-insight__report-kpis">
        <div className="daily-insight__report-kpi">
          <dt>热点</dt>
          <dd>{report.hotspots.length}</dd>
        </div>
        <div className="daily-insight__report-kpi">
          <dt>深度</dt>
          <dd>{report.deepDives.length}</dd>
        </div>
        <div className="daily-insight__report-kpi">
          <dt>趋势</dt>
          <dd>{report.trends.length}</dd>
        </div>
        <div className="daily-insight__report-kpi">
          <dt>风险/机会</dt>
          <dd>{riskKpi}</dd>
        </div>
      </dl>
    </header>
  );
}
