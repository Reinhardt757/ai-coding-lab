const API_BASE = (import.meta.env.VITE_DAILY_API_BASE ?? '').replace(/\/$/, '');

/** Vitest 环境下拼接直连后端的完整 URL */
export function dailyApiUrl(path: string): string {
  return `${API_BASE}${path}`;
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
