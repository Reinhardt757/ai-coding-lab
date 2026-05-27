import type { DashboardData, RunStatusResponse } from '../types';

/** 开发态留空走 Vite proxy；Vitest/直连时设为 http://127.0.0.1:3920 */
const API_BASE = (import.meta.env.VITE_DAILY_API_BASE ?? '').replace(/\/$/, '');

const POLL_MS = 2000;

/** 拼接 API 根路径与相对路径（开发态 API_BASE 为空则走同源 proxy） */
function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

/** 后端 POST /api/run 返回 409 时抛出；表示已有流水线在跑，应轮询而非再 POST */
export class PipelineBusyError extends Error {
  /** 固定 message `PIPELINE_BUSY`，供 startOrResumeDailyRun 识别 409 */
  constructor() {
    super('PIPELINE_BUSY');
    this.name = 'PipelineBusyError';
  }
}

/** 封装 fetch：非 2xx 抛错并附带 HTTP status */
async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(path), init);
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status} ${path}`);
    (err as Error & { status: number }).status = res.status;
    throw err;
  }
  return res.json() as Promise<T>;
}

/** 探测后端是否存活 */
export async function fetchHealth(): Promise<{ ok: boolean }> {
  return apiFetch('/api/health');
}

/** 查询当前流水线状态与进度 */
export async function fetchRunStatus(): Promise<RunStatusResponse> {
  return apiFetch('/api/run/status');
}

/** 异步触发整轮流水线；409 时抛 PipelineBusyError */
export async function triggerDailyRun(): Promise<{ runId: string }> {
  const res = await fetch(apiUrl('/api/run'), { method: 'POST' });
  if (res.status === 409) throw new PipelineBusyError();
  if (!res.ok) throw new Error(`POST /api/run failed: ${res.status}`);
  return res.json() as Promise<{ runId: string }>;
}

/** meta + 三件套均 200 才视为有效产出，避免仅有残缺文件时误判 Ready */
export async function hasValidOutput(): Promise<boolean> {
  try {
    await apiFetch('/api/meta');
    await Promise.all([
      apiFetch('/api/structured'),
      apiFetch('/api/charts'),
      apiFetch('/api/report'),
    ]);
    return true;
  } catch {
    return false;
  }
}

/** 并行拉取 structured、charts、report 三件套 */
export async function fetchDashboard(): Promise<DashboardData> {
  const [structured, charts, report] = await Promise.all([
    apiFetch<DashboardData['structured']>('/api/structured'),
    apiFetch<DashboardData['charts']>('/api/charts'),
    apiFetch<DashboardData['report']>('/api/report'),
  ]);
  return { structured, charts, report };
}

/** 每 POLL_MS 轮询直到 status 为 done 或 failed */
export async function pollUntilDone(): Promise<RunStatusResponse> {
  for (;;) {
    const status = await fetchRunStatus();
    if (status.status === 'done' || status.status === 'failed') {
      return status;
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
}

/**
 * 进入场景编排（§1.5）：先 status → 有产出只读 → 否则 POST 一整轮流水线（后端 N+1 次 LLM）。
 */
export async function startOrResumeDailyRun(
  options?: { forceRegenerate?: boolean },
): Promise<DashboardData> {
  const status = await fetchRunStatus();

  // 场景 A：刷新页面时后端仍在跑 → 只轮询，不重复触发 LLM
  if (status.status === 'running') {
    const final = await pollUntilDone();
    if (final.status === 'failed' && !(await hasValidOutput())) {
      throw new Error(final.error ?? 'Pipeline failed');
    }
    return fetchDashboard();
  }

  // 已有磁盘产出时只读展示，不触发 runPipeline，避免每次刷新重复 DeepSeek
  if (!options?.forceRegenerate && (await hasValidOutput())) {
    return fetchDashboard();
  }

  // 场景 B：上次失败且无残缺 output → 首次进入报错；点「重新生成」时 forceRegenerate 跳过
  if (status.status === 'failed' && !(await hasValidOutput())) {
    if (!options?.forceRegenerate) {
      throw new Error(status.error ?? 'Pipeline failed');
    }
  }

  // 场景 C：无产出或用户强制重跑 → 一次 POST 触发后端整轮流水线
  try {
    await triggerDailyRun();
  } catch (e) {
    // 409：其他标签页已在跑，仅轮询，不 Toast
    if (!(e instanceof PipelineBusyError)) throw e;
  }

  const final = await pollUntilDone();
  if (final.status === 'failed') {
    throw new Error(final.error ?? 'Pipeline failed');
  }
  return fetchDashboard();
}
