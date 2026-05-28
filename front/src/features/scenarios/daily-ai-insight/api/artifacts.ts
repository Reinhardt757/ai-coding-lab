/**
 * 三件套（structured / charts / report）读盘与完整性判断。
 * 渐进展示用 fetchArtifactsOptional；终态兜底用 fetchDashboard（缺一则 404 抛错）。
 */

import type { ChartsData, DashboardData, ReportView } from '../types';
import { fetchArtifactOptional } from './http';
import { storeRunId } from './runIdStorage';
import { fetchCharts, fetchReport, fetchStructured } from './endpoints';

/** 三个产物文件均已落盘（任一路径网络错误则视为不完整） */
export async function hasValidOutput(runId: string): Promise<boolean> {
  try {
    const [structured, charts, report] = await Promise.all([
      fetchArtifactOptional<DashboardData['structured']>(
        '/api/structured',
        runId,
      ),
      fetchArtifactOptional<ChartsData>('/api/charts', runId),
      fetchArtifactOptional<ReportView>('/api/report', runId),
    ]);
    return Boolean(structured && charts && report);
  } catch {
    return false;
  }
}

/** 强拉三件套；用于渐进回调未凑齐时的兜底 */
export async function fetchDashboard(runId: string): Promise<DashboardData> {
  const [structured, charts, report] = await Promise.all([
    fetchStructured(runId),
    fetchCharts(runId),
    fetchReport(runId),
  ]);
  storeRunId(runId);
  return { structured, charts, report };
}

export type ArtifactTriple = {
  structured: DashboardData['structured'] | null;
  charts: ChartsData | null;
  report: ReportView | null;
};

/** 并行探测三件套；404 项为 null，不抛错 */
export async function fetchArtifactsOptional(
  runId: string,
): Promise<ArtifactTriple> {
  const [structured, charts, report] = await Promise.all([
    fetchArtifactOptional<DashboardData['structured']>('/api/structured', runId),
    fetchArtifactOptional<ChartsData>('/api/charts', runId),
    fetchArtifactOptional<ReportView>('/api/report', runId),
  ]);
  return { structured, charts, report };
}
