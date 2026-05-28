/**
 * API 层常量。POLL_MS 与 status / 三件套轮询间隔一致（见 progressiveDashboard）。
 */

/** 开发默认走同源 /api（Vite proxy）；集成测可设 VITE_DAILY_API_BASE 直连 3920 */
export const API_BASE = (import.meta.env.VITE_DAILY_API_BASE ?? '').replace(
  /\/$/,
  '',
);

/** status 与产物轮询间隔（毫秒） */
export const POLL_MS = 1000;

/** 刷新页面后恢复「当次 run」；仅存 runId，不落盘业务数据 */
export const RUN_ID_STORAGE_KEY = 'dailyInsightRunId';
