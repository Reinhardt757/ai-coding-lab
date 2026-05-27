# Design — Daily AI Insight

## 架构

- 只读 API：`/api/meta`（可无 runId）、`/api/structured|charts|report?runId=`、`/api/run/status?runId=`；触发：`POST /api/run` 返回 runId。
- Vite proxy `/api` → `localhost:3920`。

## 组件

- `DailyAiInsightScenario`：mount 调用 `startOrResumeDailyRun`。
- `StructuredList` / `ChartsSection` / `ReportSection`（`GET /api/report` 返回 `ReportView` JSON，按四节字段渲染，不解析 Markdown）。

## 错误态

- 无法连接后端：提示启动 `backend` 下 `npm run dev`（端口 3920）。
- `failed` 且无 output：Error + 重新生成。
