import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import type { ChartListFilter } from '../filterStructuredByChart';
import type { ChartsData } from '../types';
import { buildBarChartOption } from './buildBarChartOption';
import './ChartsSection.css';

const TOPIC_BAR_COLOR = '#4a90d9';
const EVENT_TYPE_BAR_COLOR = '#6b8e23';
const CHART_HEIGHT_PX = 280;

type ChartsSectionProps = {
  charts: ChartsData;
  activeFilter: ChartListFilter | null;
  onFilterChange: (filter: ChartListFilter | null) => void;
};

type BarClickParams = {
  name?: string;
};

function handleBarClick(
  dimension: ChartListFilter['dimension'],
  params: BarClickParams,
  activeFilter: ChartListFilter | null,
  onFilterChange: (filter: ChartListFilter | null) => void,
) {
  const label = params.name?.trim();
  if (!label) return;
  if (
    activeFilter?.dimension === dimension &&
    activeFilter.label === label
  ) {
    onFilterChange(null);
    return;
  }
  onFilterChange({ dimension, label });
}

/** 话题 / 事件类型分布（ECharts 横向条形图，点击联动列表筛选） */
export function ChartsSection({
  charts,
  activeFilter,
  onFilterChange,
}: ChartsSectionProps) {
  const topicOption = useMemo(
    () =>
      buildBarChartOption(
        charts.topicDistribution,
        TOPIC_BAR_COLOR,
        activeFilter?.dimension === 'topic' ? activeFilter.label : undefined,
      ),
    [charts.topicDistribution, activeFilter],
  );

  const eventTypeOption = useMemo(
    () =>
      buildBarChartOption(
        charts.eventTypeDistribution,
        EVENT_TYPE_BAR_COLOR,
        activeFilter?.dimension === 'eventType'
          ? activeFilter.label
          : undefined,
      ),
    [charts.eventTypeDistribution, activeFilter],
  );

  return (
    <section className="daily-insight__charts" aria-label="话题与事件类型">
      <h2 className="daily-insight__section-title">话题与事件类型</h2>
      <p className="daily-insight__charts-hint">点击条形可筛选下方结构化列表</p>
      <div className="daily-insight__charts-grid">
        <div className="daily-insight__chart-card">
          <h3 className="daily-insight__chart-title">话题分布</h3>
          <ReactECharts
            className="daily-insight__echart"
            style={{ height: CHART_HEIGHT_PX }}
            option={topicOption}
            notMerge
            lazyUpdate
            onEvents={{
              click: (params: BarClickParams) =>
                handleBarClick(
                  'topic',
                  params,
                  activeFilter,
                  onFilterChange,
                ),
            }}
          />
        </div>
        <div className="daily-insight__chart-card">
          <h3 className="daily-insight__chart-title">事件类型分布</h3>
          <ReactECharts
            className="daily-insight__echart"
            style={{ height: CHART_HEIGHT_PX }}
            option={eventTypeOption}
            notMerge
            lazyUpdate
            onEvents={{
              click: (params: BarClickParams) =>
                handleBarClick(
                  'eventType',
                  params,
                  activeFilter,
                  onFilterChange,
                ),
            }}
          />
        </div>
      </div>
    </section>
  );
}
