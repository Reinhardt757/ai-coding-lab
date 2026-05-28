/**
 * 底层 HTTP：拼 URL、非 2xx 抛错、产物 404 视为「尚未就绪」。
 * 业务语义请求请用 endpoints / artifacts，勿在组件里直接调本模块。
 */

import { API_BASE } from './config';

export function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export function withRunIdQuery(path: string, runId: string): string {
  const sep = path.includes('?') ? '&' : '?';
  return `${path}${sep}runId=${encodeURIComponent(runId)}`;
}

/** 非 2xx 抛错；用于 health、meta、status 等「必须有响应」的接口 */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(apiUrl(path), init);
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status} ${path}`);
    (err as Error & { status: number }).status = res.status;
    throw err;
  }
  return res.json() as Promise<T>;
}

/** 流水线写入中：404 → null；其它非 2xx 仍抛错（供渐进轮询用） */
export async function fetchArtifactOptional<T>(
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

/** 支持 AbortSignal，供轮询循环在组件卸载时退出 */
export function sleep(ms: number, signal?: AbortSignal): Promise<void> {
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
