/**
 * Daily Insight 浏览器侧 API 层（经 Vite proxy 访问 Hono `/api/*`）。
 *
 * 场景入口请只从本文件 import，勿直接引用子模块，避免耦合实现细节。
 *
 * 模块职责：
 * - config / runIdStorage — 环境常量、当前 runId 的 sessionStorage
 * - http — URL 拼装、通用 fetch、可中断 sleep
 * - endpoints — 单路由请求（health / meta / status / 三件套 / POST run）
 * - artifacts — 三件套是否齐全、一次性拉全量
 * - poll — 仅轮询 run status 至 done/failed
 * - progressiveDashboard — 进入页编排：四路并行轮询 + 恢复/冷启动策略
 */

export { POLL_MS } from './config';
export { PipelineBusyError } from './pipelineBusyError';
export { readStoredRunId } from './runIdStorage';

export {
  fetchCharts,
  fetchHealth,
  fetchMeta,
  fetchReport,
  fetchRunStatus,
  fetchStructured,
  triggerDailyRun,
} from './endpoints';

export { fetchDashboard, hasValidOutput } from './artifacts';

export { pollUntilDone, type PollUntilDoneOptions } from './poll';

export {
  runProgressiveDashboard,
  startOrResumeDailyRun,
  type ProgressiveDashboardCallbacks,
  type RunProgressiveDashboardOptions,
  type StartOrResumeDailyRunOptions,
} from './progressiveDashboard';
