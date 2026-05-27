import type { PipelineProgress } from '../pipeline/runPipeline.js';

export type RunStatus = 'idle' | 'running' | 'failed' | 'done';

type RunState = {
  status: RunStatus;
  runId?: string;
  progress?: PipelineProgress;
  error?: string;
};

/**
 * 进程内运行态（非持久化）。
 * 与磁盘 logs/<runId>/ 解耦：服务重启后 status 会 idle，前端用 runId 读盘或 GET /api/meta 取最新 run。
 */
let state: RunState = { status: 'idle' };

/** 返回当前流水线状态的快照（供 GET /api/run/status） */
export function getRunState(): RunState {
  return { ...state };
}

/** 标记流水线开始；若已在 running 则返回 false（调用方应 409） */
export function setRunning(runId: string): boolean {
  if (state.status === 'running') return false;
  state = { status: 'running', runId, progress: { phase: 'extract', current: 0, total: 0 } };
  return true;
}

/** 更新 extract/analyze 进度，仅 running 时生效 */
export function setProgress(progress: PipelineProgress): void {
  if (state.status === 'running') {
    state = { ...state, progress };
  }
}

/** 流水线成功结束 */
export function setDone(runId: string): void {
  state = { status: 'done', runId };
}

/** 流水线异常结束，error 会返回给前端 */
export function setFailed(error: string, runId?: string): void {
  state = { status: 'failed', error, runId };
}

/** 重置为 idle（测试或运维用，正常流程不调用） */
export function resetIdle(): void {
  state = { status: 'idle' };
}
