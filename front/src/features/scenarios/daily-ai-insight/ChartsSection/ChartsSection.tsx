import type { ChartsData } from '../types';
import './ChartsSection.css';

type ChartsSectionProps = {
  charts: ChartsData;
};

/** 中间：由后端 buildCharts 统计的话题/情感分布（CSS 条形图，无第三方图表库） */
export function ChartsSection({ charts }: ChartsSectionProps) {
  const maxTopic = Math.max(
    ...charts.topicDistribution.map((t) => t.count),
    1,
  );
  const maxSentiment = Math.max(
    ...charts.sentimentBreakdown.map((s) => s.count),
    1,
  );

  return (
    <section className="daily-insight__charts" aria-label="可视化图表">
      <h2 className="daily-insight__section-title">话题与情感分布</h2>
      <div className="daily-insight__charts-grid">
        <div className="daily-insight__chart-card">
          <h3 className="daily-insight__chart-title">话题分布</h3>
          <ul className="daily-insight__bar-chart">
            {charts.topicDistribution.map((row) => (
              <li key={row.label} className="daily-insight__bar-row">
                <span className="daily-insight__bar-label">{row.label}</span>
                <span
                  className="daily-insight__bar-fill"
                  style={{ width: `${(row.count / maxTopic) * 100}%` }}
                />
                <span className="daily-insight__bar-value">{row.count}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="daily-insight__chart-card">
          <h3 className="daily-insight__chart-title">情感分布</h3>
          <ul className="daily-insight__bar-chart">
            {charts.sentimentBreakdown.map((row) => (
              <li key={row.label} className="daily-insight__bar-row">
                <span className="daily-insight__bar-label">{row.label}</span>
                <span
                  className="daily-insight__bar-fill daily-insight__bar-fill--sentiment"
                  style={{ width: `${(row.count / maxSentiment) * 100}%` }}
                />
                <span className="daily-insight__bar-value">{row.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
