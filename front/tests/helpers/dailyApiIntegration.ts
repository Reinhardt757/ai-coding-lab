const API_BASE = (import.meta.env.VITE_DAILY_API_BASE ?? '').replace(/\/$/, '');

/** Vitest 环境下拼接直连后端的完整 URL */
export function dailyApiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

import {
  fetchMeta,
  hasValidOutput,
} from '../../src/features/scenarios/daily-ai-insight/api/dailyInsightClient';

/** 磁盘上是否存在可读的完整 run（最新 meta + 三件套） */
export async function isDailyOutputReady(): Promise<boolean> {
  try {
    const meta = await fetchMeta();
    return await hasValidOutput(meta.runId);
  } catch {
    return false;
  }
}

/** 集成测试前置：3920 健康检查是否通过 */
export async function isDailyApiAvailable(): Promise<boolean> {
  try {
    const res = await fetch(dailyApiUrl('/api/health'));
    if (!res.ok) return false;
    const body = (await res.json()) as { ok?: boolean };
    return body.ok === true;
  } catch {
    return false;
  }
}
