import { describe, expect, it } from 'vitest';
import { buildBarChartOption } from '../../../../../src/features/scenarios/daily-ai-insight/ChartsSection/buildBarChartOption';

describe('buildBarChartOption', () => {
  it('builds horizontal bar categories and counts', () => {
    const option = buildBarChartOption(
      [
        { label: '大模型', count: 3 },
        { label: '政策', count: 1 },
      ],
      '#4a90d9',
    );
    const yAxis = option.yAxis;
    expect(Array.isArray(yAxis) ? yAxis[0] : yAxis).toMatchObject({
      data: ['大模型', '政策'],
      inverse: true,
    });
    const series = option.series;
    const firstSeries = Array.isArray(series) ? series[0] : series;
    expect(firstSeries).toMatchObject({
      type: 'bar',
      data: [
        { value: 3, itemStyle: { color: '#4a90d9' } },
        { value: 1, itemStyle: { color: '#4a90d9' } },
      ],
    });
  });

  it('sorts by count descending so the largest category is first row', () => {
    const option = buildBarChartOption(
      [
        { label: '政策', count: 1 },
        { label: '产品', count: 39 },
        { label: '大模型', count: 16 },
      ],
      '#4a90d9',
    );
    const yAxis = option.yAxis;
    const axis = Array.isArray(yAxis) ? yAxis[0] : yAxis;
    expect(axis && 'data' in axis ? axis.data : []).toEqual([
      '产品',
      '大模型',
      '政策',
    ]);
  });

  it('dims non-active bars when activeLabel is set', () => {
    const option = buildBarChartOption(
      [{ label: '大模型', count: 2 }],
      '#4a90d9',
      '其他',
    );
    const series = option.series;
    const firstSeries = Array.isArray(series) ? series[0] : series;
    const data =
      firstSeries && 'data' in firstSeries
        ? (firstSeries.data as { itemStyle: { color: string } }[])
        : [];
    expect(data[0]).toMatchObject({
      itemStyle: { color: '#4a90d955' },
    });
  });
});
