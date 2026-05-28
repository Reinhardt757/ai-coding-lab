/**
 * 与后端路由一一对应的请求函数（不含进入页编排逻辑）。
 */

import type { ChartsData, DashboardData, ReportView, RunStatusResponse } from '../types';
import { apiFetch, apiUrl, withRunIdQuery } from './http';
import { PipelineBusyError } from './pipelineBusyError';
import { storeRunId } from './runIdStorage';

export async function fetchHealth(): Promise<{ ok: boolean }> {
  return apiFetch('/api/health');
}

/** 磁盘上最新一次「完整」run 的摘要（无 runId 查询参数） */
export async function fetchMeta(): Promise<{
  runId: string;
  generatedAt?: string;
  itemCount?: number;
}> {
  return apiFetch('/api/meta');
}

export async function fetchRunStatus(runId: string): Promise<RunStatusResponse> {
  return apiFetch(withRunIdQuery('/api/run/status', runId));
}

export async function fetchStructured(runId: string) {
  return apiFetch<DashboardData['structured']>(
    withRunIdQuery('/api/structured', runId),
  );
}

export async function fetchCharts(runId: string) {
  return apiFetch<ChartsData>(withRunIdQuery('/api/charts', runId));
}

export async function fetchReport(runId: string) {
  return apiFetch<ReportView>(withRunIdQuery('/api/report', runId));
}

/**
 * 触发异步流水线。202 返回新 runId 并写入 sessionStorage；
 * 409 表示已有 run 在执行（见 PipelineBusyError）。
 */
export async function triggerDailyRun(): Promise<{ runId: string }> {
  const res = await fetch(apiUrl('/api/run'), { method: 'POST' });
  if (res.status === 409) {
    const body = (await res.json()) as { runId?: string };
    throw new PipelineBusyError(body.runId);
  }
  if (!res.ok) throw new Error(`POST /api/run failed: ${res.status}`);
  const payload = (await res.json()) as { runId: string };
  storeRunId(payload.runId);
  return payload;
}
