import type { EChartsOption } from 'echarts';

export type DistributionRow = { label: string; count: number };

/** 横向条形图 option；activeLabel 与当前筛选一致时高亮该条 */
export function buildBarChartOption(
  rows: DistributionRow[],
  barColor: string,
  activeLabel?: string,
): EChartsOption {
  const sorted = [...rows].sort((a, b) => b.count - a.count);
  const labels = sorted.map((r) => r.label);
  const data = sorted.map((r) => ({
    value: r.count,
    itemStyle: {
      color:
        activeLabel === undefined || activeLabel === r.label
          ? barColor
          : `${barColor}55`,
    },
  }));

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
    },
    grid: {
      left: 8,
      right: 24,
      top: 8,
      bottom: 8,
      containLabel: true,
    },
    xAxis: {
      type: 'value',
      minInterval: 1,
    },
    yAxis: {
      type: 'category',
      data: labels,
      /** 数量最多排在第一行（图表顶部） */
      inverse: true,
      axisLabel: { width: 72, overflow: 'truncate' },
    },
    series: [
      {
        type: 'bar',
        data,
        barMaxWidth: 28,
        emphasis: {
          itemStyle: { opacity: 0.9 },
        },
      },
    ],
  };
}
