# Daily AI Insight 场景

AI 舆情分析日报（笔试 MVP）：进入场景自动按 §1.5 编排 API，展示结构化列表、图表与四节报告。

后端：仓库根 [`backend/`](../../../../../backend)（`npm run dev`，端口 3920）。前端通过 Vite proxy 访问 `/api`；Vitest 使用 `VITE_DAILY_API_BASE=http://127.0.0.1:3920` 直连。

跑集成测试 / E2E 前须先启动后端，且 `backend/logs/` 中有完整 run（或自行 `POST /api/run` 后轮询 `?runId=`）。
