# Design — Daily AI Insight

## 架构

- 只读 API：`/api/meta`（最新完整 run）、`/api/structured|charts|report?runId=`、`/api/run/status?runId=`；触发：`POST /api/run` 返回 runId。
- Vite proxy `/api` → `localhost:3920`。

## 组件

- `DailyAiInsightScenario`：mount 调用 `startOrResumeDailyRun`；**双 Tab**（`InsightTabs`）：结构化结果 / 分析日报。
- `StructuredList` / `ChartsSection`（ECharts，可联动列表，仅结构化 Tab）/ `ReportSection`（`ReportCard` 四节纯文本；深度/趋势/风险条目用 `report-entry` 卡片分隔）。

## API 展示字段（数据处理在后端）

| 接口 | 前端直接展示的字段 |
|------|-------------------|
| `GET /api/structured` | `title`、`sourceUrl`（可选）、`oneLineSummary`、`topics`（中文）、`sentiment`（中文）、`eventTypeLabel`（中文）；`sentimentKey`、`eventType` 仅筛选/样式 |
| `GET /api/charts` | `topicDistribution[].label`、`eventTypeDistribution[].label`（中文） |
| `GET /api/report` | `hotspots[].summary`；`deepDives[].background` / `impactAnalysis` / `impactLevel`；`trends[].insight`；`relatedNews` / `evidenceNews`：`{ title, sourceUrl? }[]` |

`impactLevel`（高/中/低）：analyze Prompt 约定 + 后端 `resolveImpactLevel`（关联 structured 含 `funding` 话题或融资类 `eventType` 时抬档）。

前端禁止维护枚举→中文映射表；旧 run 由后端 `enrich*` / `mergeStructuredTitles` 在返回前处理。

## 运行态 / 轮询

| viewState | 触发 | UI |
|-----------|------|-----|
| `loading` | 只读拉取已有 run 三件套 | 默认「结构化结果」Tab；列表占位「正在加载…」 |
| `running` | `POST /api/run` 或恢复 running run | extract 进度在结构化 Tab 占位区；**分析日报 Tab 置灰** + `title` hover 提示 |
| `ready` | 三件套均已拉取 | 两 Tab 均可切换；结构化 Tab 含可联动图表 + 列表；日报 Tab 为四节文字报告 |

**轮询间隔**：`POLL_MS = 1000`（status / structured / charts / report 四路并行）。

**渐进展示**：`structured` / `charts` / `report` 各自 404→200 后更新状态；**无** charts/report 区块内占位文案。

**图表联动**：ECharts 条形图点击 → `chartFilter` → `filterStructuredByChart` 过滤虚拟列表；再点同条清除。

**结构化列表**：固定视口 + `@tanstack/react-virtual`；筛选时标题展示「筛选：{label}（n 条）」与「清除筛选」。

## 错误态

- 无法连接后端：提示启动 `backend` 下 `npm run dev`（端口 3920）。
- `failed` 且无 output：Error + 重新生成。
