/**
 * 进入「AI 舆情日报」场景的编排（方案 A：四路并行轮询）。
 *
 * status 一路 + structured / charts / report 各一路；某文件 404 则继续轮询，
 * 直至该文件就绪或 run 进入终态。extract 完成后即可先展示结构化列表。
 *
 * 进入策略（非 forceRegenerate）：
 *   1. sessionStorage 中的 runId — 恢复 running 轮询，或加载已完成的当次 run
 *   2. GET /api/meta — 冷启动读磁盘最新完整 run（runId 不早于已存 runId）
 *   3. POST /api/run — 无可用 run 时触发；409 则挂到服务端返回的 activeRunId
 */

import type { ChartsData, DashboardData, ReportView, RunStatusResponse } from '../types';
import {
  fetchArtifactsOptional,
  fetchDashboard,
  hasValidOutput,
} from './artifacts';
import { POLL_MS } from './config';
import { fetchMeta, fetchRunStatus, triggerDailyRun } from './endpoints';
import { fetchArtifactOptional, sleep } from './http';
import { PipelineBusyError } from './pipelineBusyError';
import { getStoredRunId, storeRunId } from './runIdStorage';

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

async function emitArtifactsFromDisk(
  runId: string,
  callbacks: ProgressiveDashboardCallbacks,
) {
  const parts = await fetchArtifactsOptional(runId);
  if (parts.structured) callbacks.onStructured?.(parts.structured);
  if (parts.charts) callbacks.onCharts?.(parts.charts);
  if (parts.report) callbacks.onReport?.(parts.report);
  return parts;
}

/** 四路 Promise.all：status 至终态，各产物首次 404→有数据 时回调一次 */
async function pollRunUntilComplete(
  activeRunId: string,
  options: RunProgressiveDashboardOptions,
): Promise<{ runId: string; finalStatus: RunStatusResponse }> {
  const { signal } = options;
  let terminalStatus: RunStatusResponse | null = null;
  const isTerminal = () =>
    terminalStatus?.status === 'done' || terminalStatus?.status === 'failed';

  const pollStatusLoop = async () => {
    for (;;) {
      if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
      const status = await fetchRunStatus(activeRunId);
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
      const data = await fetchArtifactOptional<T>(path, activeRunId);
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
    terminalStatus ?? (await fetchRunStatus(activeRunId));
  // failed 但部分阶段已落盘时仍展示，避免空白页
  if (finalStatus.status === 'failed') {
    const parts = await emitArtifactsFromDisk(activeRunId, options);
    if (!parts.structured && !parts.charts && !parts.report) {
      throw new Error(finalStatus.error ?? 'Pipeline failed');
    }
  }

  storeRunId(activeRunId);
  return { runId: activeRunId, finalStatus };
}

async function tryResumeStoredRun(
  storedId: string,
  options: RunProgressiveDashboardOptions,
): Promise<{ runId: string; finalStatus: RunStatusResponse } | null> {
  const status = await fetchRunStatus(storedId);
  options.onRunStatus?.(status);

  if (status.status === 'running') {
    storeRunId(storedId);
    return pollRunUntilComplete(storedId, options);
  }

  if (status.status === 'done') {
    const parts = await emitArtifactsFromDisk(storedId, options);
    if (parts.structured && parts.charts && parts.report) {
      storeRunId(storedId);
      return { runId: storedId, finalStatus: status };
    }
    return null;
  }

  if (status.status === 'failed') {
    const parts = await emitArtifactsFromDisk(storedId, options);
    if (parts.structured || parts.charts || parts.report) {
      storeRunId(storedId);
      return { runId: storedId, finalStatus: status };
    }
    throw new Error(status.error ?? 'Pipeline failed');
  }

  return null;
}

export async function runProgressiveDashboard(
  options: RunProgressiveDashboardOptions = {},
): Promise<{ runId: string; finalStatus: RunStatusResponse }> {
  const { forceRegenerate } = options;

  if (!forceRegenerate) {
    const storedId = getStoredRunId();
    if (storedId) {
      try {
        const resumed = await tryResumeStoredRun(storedId, options);
        if (resumed) return resumed;
      } catch (err) {
        if (err instanceof Error && err.message.includes('Pipeline failed')) {
          throw err;
        }
        /* status 404 或磁盘不完整时回退 meta / POST */
      }
    }

    try {
      const meta = await fetchMeta();
      if (meta.runId && (await hasValidOutput(meta.runId))) {
        const stored = getStoredRunId();
        if (!stored || meta.runId.localeCompare(stored) >= 0) {
          storeRunId(meta.runId);
          await emitArtifactsFromDisk(meta.runId, options);
          const finalStatus: RunStatusResponse = {
            status: 'done',
            runId: meta.runId,
          };
          options.onRunStatus?.(finalStatus);
          return { runId: meta.runId, finalStatus };
        }
      }
    } catch {
      /* 继续 POST */
    }
  }

  let runId: string;
  try {
    const started = await triggerDailyRun();
    runId = started.runId;
  } catch (e) {
    if (e instanceof PipelineBusyError) {
      runId = e.activeRunId ?? getStoredRunId() ?? '';
      if (!runId) throw e;
      storeRunId(runId);
    } else {
      throw e;
    }
  }

  return pollRunUntilComplete(runId, options);
}

export type StartOrResumeDailyRunOptions = ProgressiveDashboardCallbacks & {
  forceRegenerate?: boolean;
  /** @deprecated 使用 onRunStatus */
  onProgress?: (status: RunStatusResponse) => void;
  signal?: AbortSignal;
};

/** 兼容旧调用：渐进回调凑齐三件套后返回；缺项则 fetchDashboard 兜底 */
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
    return fetchDashboard(runId);
  }

  return parts as DashboardData;
}
