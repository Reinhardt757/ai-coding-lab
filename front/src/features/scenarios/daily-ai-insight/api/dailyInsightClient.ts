import type {
  ChartsData,
  DashboardData,
  ReportView,
  RunStatusResponse,
} from '../types';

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

/** 产物未落盘时返回 null（404），其它非 2xx 抛错 */
async function fetchArtifactOptional<T>(
  path: string,
  runId: string,
): Promise<T | null> {
  const res = await fetch(apiUrl(withRunIdQuery(path, runId)));
  if (res.status === 404) return null;
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status} ${path}`);
    (err as Error & { status: number }).status = res.status;
    throw err;
  }
  return res.json() as Promise<T>;
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
      },
      { once: true },
    );
  });
}

export async function fetchHealth(): Promise<{ ok: boolean }> {
  return apiFetch('/api/health');
}

/** 返回磁盘上最新完整 run 的 meta（GET /api/meta，无查询参数） */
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

export async function fetchDashboard(runId: string): Promise<DashboardData> {
  const [structured, charts, report] = await Promise.all([
    fetchStructured(runId),
    fetchCharts(runId),
    fetchReport(runId),
  ]);
  storeRunId(runId);
  return { structured, charts, report };
}

export type PollUntilDoneOptions = {
  onProgress?: (status: RunStatusResponse) => void;
  signal?: AbortSignal;
};

export async function pollUntilDone(
  runId: string,
  options?: PollUntilDoneOptions,
): Promise<RunStatusResponse> {
  for (;;) {
    if (options?.signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }
    const status = await fetchRunStatus(runId);
    options?.onProgress?.(status);
    if (status.status === 'done' || status.status === 'failed') {
      return status;
    }
    await sleep(POLL_MS, options?.signal);
  }
}

export type ProgressiveDashboardCallbacks = {
  onRunStatus?: (status: RunStatusResponse) => void;
  onStructured?: (data: DashboardData['structured']) => void;
  onCharts?: (data: ChartsData) => void;
  onReport?: (data: ReportView) => void;
};

export type RunProgressiveDashboardOptions = ProgressiveDashboardCallbacks & {
  forceRegenerate?: boolean;
  signal?: AbortSignal;
};

/**
 * 方案 A：status / structured / charts / report 四路独立轮询；
 * extract 完成后即可展示结构化列表，图表与日报在各自文件就绪后展示。
 */
export async function runProgressiveDashboard(
  options: RunProgressiveDashboardOptions = {},
): Promise<{ runId: string; finalStatus: RunStatusResponse }> {
  const { signal, forceRegenerate } = options;
  let runId: string | undefined;

  const emitArtifactsFromDisk = async (id: string) => {
    const [structured, charts, report] = await Promise.all([
      fetchArtifactOptional<DashboardData['structured']>('/api/structured', id),
      fetchArtifactOptional<ChartsData>('/api/charts', id),
      fetchArtifactOptional<ReportView>('/api/report', id),
    ]);
    if (structured) options.onStructured?.(structured);
    if (charts) options.onCharts?.(charts);
    if (report) options.onReport?.(report);
    return { structured, charts, report };
  };

  if (!forceRegenerate) {
    try {
      const meta = await fetchMeta();
      if (meta.runId && (await hasValidOutput(meta.runId))) {
        runId = meta.runId;
        storeRunId(runId);
        await emitArtifactsFromDisk(runId);
        const finalStatus: RunStatusResponse = { status: 'done', runId };
        options.onRunStatus?.(finalStatus);
        return { runId, finalStatus };
      }
    } catch {
      /* 继续 POST */
    }
  }

  runId = getStoredRunId();

  if (runId && !forceRegenerate) {
    try {
      const status = await fetchRunStatus(runId);
      options.onRunStatus?.(status);
      if (status.status === 'done') {
        const parts = await emitArtifactsFromDisk(runId);
        if (parts.structured && parts.charts && parts.report) {
          return { runId, finalStatus: status };
        }
      }
      if (status.status === 'failed') {
        const parts = await emitArtifactsFromDisk(runId);
        if (parts.structured || parts.charts || parts.report) {
          return { runId, finalStatus: status };
        }
        throw new Error(status.error ?? 'Pipeline failed');
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('Pipeline failed')) {
        throw err;
      }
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

  let terminalStatus: RunStatusResponse | null = null;
  const isTerminal = () =>
    terminalStatus?.status === 'done' || terminalStatus?.status === 'failed';

  const pollStatusLoop = async () => {
    for (;;) {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      const status = await fetchRunStatus(runId!);
      terminalStatus = status;
      options.onRunStatus?.(status);
      if (isTerminal()) return;
      await sleep(POLL_MS, signal);
    }
  };

  const pollArtifactLoop = async <T,>(
    path: string,
    onData: (data: T) => void,
  ) => {
    for (;;) {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      const data = await fetchArtifactOptional<T>(path, runId!);
      if (data) {
        onData(data);
        return;
      }
      if (isTerminal()) return;
      await sleep(POLL_MS, signal);
    }
  };

  await Promise.all([
    pollStatusLoop(),
    pollArtifactLoop('/api/structured', (data) =>
      options.onStructured?.(data as DashboardData['structured']),
    ),
    pollArtifactLoop('/api/charts', (data) =>
      options.onCharts?.(data as ChartsData),
    ),
    pollArtifactLoop('/api/report', (data) =>
      options.onReport?.(data as ReportView),
    ),
  ]);

  const finalStatus =
    terminalStatus ?? (await fetchRunStatus(runId));
  if (finalStatus.status === 'failed') {
    const parts = await emitArtifactsFromDisk(runId);
    if (!parts.structured && !parts.charts && !parts.report) {
      throw new Error(finalStatus.error ?? 'Pipeline failed');
    }
  }

  storeRunId(runId);
  return { runId, finalStatus };
}

export type StartOrResumeDailyRunOptions = ProgressiveDashboardCallbacks & {
  forceRegenerate?: boolean;
  /** @deprecated 使用 onRunStatus；保留兼容旧调用 */
  onProgress?: (status: RunStatusResponse) => void;
  signal?: AbortSignal;
};

/**
 * 兼容：组装三件套后返回。新 UI 请直接用 runProgressiveDashboard。
 */
export async function startOrResumeDailyRun(
  options?: StartOrResumeDailyRunOptions,
): Promise<DashboardData> {
  const parts: Partial<DashboardData> = {};
  const { onProgress, onRunStatus, ...rest } = options ?? {};

  const { runId } = await runProgressiveDashboard({
    ...rest,
    onRunStatus: (status) => {
      onRunStatus?.(status);
      onProgress?.(status);
    },
    onStructured: (structured) => {
      parts.structured = structured;
      options?.onStructured?.(structured);
    },
    onCharts: (charts) => {
      parts.charts = charts;
      options?.onCharts?.(charts);
    },
    onReport: (report) => {
      parts.report = report;
      options?.onReport?.(report);
    },
  });

  if (!parts.structured || !parts.charts || !parts.report) {
    const filled = await fetchDashboard(runId);
    return filled;
  }

  return parts as DashboardData;
}

/** 供 running 态 UI 轮询使用 */
export function readStoredRunId(): string | undefined {
  return getStoredRunId();
}
