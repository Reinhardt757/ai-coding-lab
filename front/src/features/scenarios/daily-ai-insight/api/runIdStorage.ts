/**
 * 当前关注 runId 的 session 级持久化。
 * 用于刷新后恢复轮询或展示当次产物；与后端 logs 目录无强一致（404 时走 meta / POST）。
 */

import { RUN_ID_STORAGE_KEY } from './config';

export function getStoredRunId(): string | undefined {
  try {
    return sessionStorage.getItem(RUN_ID_STORAGE_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

export function storeRunId(runId: string): void {
  try {
    sessionStorage.setItem(RUN_ID_STORAGE_KEY, runId);
  } catch {
    /* 隐私模式等场景下 sessionStorage 不可用 */
  }
}

/** 供 UI 展示或手动轮询时读取，语义同 getStoredRunId */
export function readStoredRunId(): string | undefined {
  return getStoredRunId();
}
