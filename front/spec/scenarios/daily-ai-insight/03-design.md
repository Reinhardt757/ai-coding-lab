# Design — Daily AI Insight

## 架构

- 只读 API：`/api/meta`（可无 runId）、`/api/structured|charts|report?runId=`、`/api/run/status?runId=`；触发：`POST /api/run` 返回 runId。
- Vite proxy `/api` → `localhost:3920`。

## 组件

- `DailyAiInsightScenario`：mount 调用 `startOrResumeDailyRun`。
- `StructuredList` / `ChartsSection` / `ReportSection`（`GET /api/report` 返回 `ReportView` JSON，按四节字段渲染，不解析 Markdown）。

## API 展示字段（数据处理在后端）

| 接口 | 前端直接展示的字段 |
|------|-------------------|
| `GET /api/structured` | `title`、`oneLineSummary`、`topics`（中文）、`sentiment`（中文）；`sentimentKey` 仅 CSS |
| `GET /api/charts` | `topicDistribution[].label`、`sentimentBreakdown[].label`（中文） |
| `GET /api/report` | `relatedTitles`、`evidenceTitles`（新闻标题，无 raw id） |

前端禁止维护枚举→中文映射表；旧 run 由后端 `enrich*` / `mergeStructuredTitles` 在返回前处理。

## 错误态

- 无法连接后端：提示启动 `backend` 下 `npm run dev`（端口 3920）。
- `failed` 且无 output：Error + 重新生成。
