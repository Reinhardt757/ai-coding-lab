import type { DashboardData, RunStatusResponse } from '../types';

const API_BASE = (import.meta.env.VITE_DAILY_API_BASE ?? '').replace(/\/$/, '');
const POLL_MS = 2000;
const RUN_ID_STORAGE_KEY = 'dailyInsightRunId';

function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

function withRunIdQuery(path: string, runId: string): string {
  const sep = path.includes('?') ? '&' : '?';
  return `${path}${sep}runId=${encodeURIComponent(runId)}`;
}

function getStoredRunId(): string | undefined {
  try {
    return sessionStorage.getItem(RUN_ID_STORAGE_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

function storeRunId(runId: string): void {
  try {
    sessionStorage.setItem(RUN_ID_STORAGE_KEY, runId);
  } catch {
    /* 隐私模式等场景下 sessionStorage 不可用 */
  }
}

/** 后端 POST /api/run 返回 409 时抛出；body 可带正在跑的 runId */
export class PipelineBusyError extends Error {
  readonly activeRunId?: string;

  constructor(activeRunId?: string) {
    super('PIPELINE_BUSY');
    this.name = 'PipelineBusyError';
    this.activeRunId = activeRunId;
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(path), init);
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status} ${path}`);
    (err as Error & { status: number }).status = res.status;
    throw err;
  }
  return res.json() as Promise<T>;
}

export async function fetchHealth(): Promise<{ ok: boolean }> {
  return apiFetch('/api/health');
}

/** 无 runId 时返回最新完整 run 的 meta；有 runId 时读指定 run */
export async function fetchMeta(runId?: string): Promise<{
  runId: string;
  generatedAt?: string;
  itemCount?: number;
}> {
  const path = runId ? withRunIdQuery('/api/meta', runId) : '/api/meta';
  return apiFetch(path);
}

export async function fetchRunStatus(runId: string): Promise<RunStatusResponse> {
  return apiFetch(withRunIdQuery('/api/run/status', runId));
}

/** 异步触发流水线；202 返回 runId 并写入 sessionStorage */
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

export async function hasValidOutput(runId: string): Promise<boolean> {
  try {
    await Promise.all([
      apiFetch(withRunIdQuery('/api/structured', runId)),
      apiFetch(withRunIdQuery('/api/charts', runId)),
      apiFetch(withRunIdQuery('/api/report', runId)),
    ]);
    return true;
  } catch {
    return false;
  }
}

export async function fetchDashboard(runId: string): Promise<DashboardData> {
  const [structured, charts, report] = await Promise.all([
    apiFetch<DashboardData['structured']>(withRunIdQuery('/api/structured', runId)),
    apiFetch<DashboardData['charts']>(withRunIdQuery('/api/charts', runId)),
    apiFetch<DashboardData['report']>(withRunIdQuery('/api/report', runId)),
  ]);
  storeRunId(runId);
  return { structured, charts, report };
}

export type PollUntilDoneOptions = {
  onProgress?: (status: RunStatusResponse) => void;
};

export async function pollUntilDone(
  runId: string,
  options?: PollUntilDoneOptions,
): Promise<RunStatusResponse> {
  for (;;) {
    const status = await fetchRunStatus(runId);
    options?.onProgress?.(status);
    if (status.status === 'done' || status.status === 'failed') {
      return status;
    }
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
}

export type StartOrResumeDailyRunOptions = {
  forceRegenerate?: boolean;
  onProgress?: (status: RunStatusResponse) => void;
};

/**
 * 进入场景：有最新完整 run 则只读；否则 POST 拿 runId → 轮询 status → 拉三件套。
 */
export async function startOrResumeDailyRun(
  options?: StartOrResumeDailyRunOptions,
): Promise<DashboardData> {
  const onProgress = options?.onProgress;
  const pollOpts = onProgress ? { onProgress } : undefined;
  if (!options?.forceRegenerate) {
    try {
      const meta = await fetchMeta();
      if (meta.runId && (await hasValidOutput(meta.runId))) {
        return fetchDashboard(meta.runId);
      }
    } catch {
      /* 无 demo / 无产出，继续走 POST */
    }
  }

  let runId = getStoredRunId();

  if (runId && !options?.forceRegenerate) {
    try {
      const status = await fetchRunStatus(runId);
      if (status.status === 'running') {
        onProgress?.(status);
        const final = await pollUntilDone(runId, pollOpts);
        if (final.status === 'failed' && !(await hasValidOutput(runId))) {
          throw new Error(final.error ?? 'Pipeline failed');
        }
        return fetchDashboard(runId);
      }
      if (status.status === 'done' && (await hasValidOutput(runId))) {
        return fetchDashboard(runId);
      }
      if (status.status === 'failed' && !(await hasValidOutput(runId))) {
        throw new Error(status.error ?? 'Pipeline failed');
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('Pipeline failed')) {
        throw err;
      }
      /* 过期 runId，下面重新 POST */
    }
  }

  try {
    const started = await triggerDailyRun();
    runId = started.runId;
  } catch (e) {
    if (e instanceof PipelineBusyError) {
      runId = e.activeRunId ?? getStoredRunId();
      if (!runId) throw e;
      storeRunId(runId);
    } else {
      throw e;
    }
  }

  const final = await pollUntilDone(runId, pollOpts);
  if (final.status === 'failed') {
    throw new Error(final.error ?? 'Pipeline failed');
  }
  return fetchDashboard(runId);
}

/** 供 running 态 UI 轮询使用 */
export function readStoredRunId(): string | undefined {
  return getStoredRunId();
}
