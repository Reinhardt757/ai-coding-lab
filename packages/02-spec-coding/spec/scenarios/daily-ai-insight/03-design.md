# Design — Daily AI Insight

## 架构

- 只读 API：`/api/meta`、`/api/structured`、`/api/charts`、`/api/report`、`/api/run/status`；触发：`POST /api/run`。
- Vite proxy `/api` → `localhost:3920`。

## 组件

- `DailyAiInsightScenario`：mount 调用 `startOrResumeDailyRun`。
- `StructuredList` / `ChartsSection` / `ReportSection`。

## 错误态

- 无法连接后端：提示启动 `daily-ai-insight npm run dev`。
- `failed` 且无 output：Error + 重新生成。
