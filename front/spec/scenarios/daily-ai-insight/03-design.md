# Design — Daily AI Insight

## 架构

- 只读 API：`/api/meta`（最新完整 run）、`/api/structured|charts|report?runId=`、`/api/run/status?runId=`；触发：`POST /api/run` 返回 runId。
- Vite proxy `/api` → `localhost:3920`。
- **页面壳**：`App.tsx` 直挂 `DailyAiInsightScenario`，场景自持顶栏与布局（**不**使用 `LabShell`）。

## 组件

- `DailyAiInsightScenario`：mount 调用 `startOrResumeDailyRun`；**双 Tab**（`InsightTabs`）：结构化结果 / 分析日报。
- `StructuredList` / `ChartsSection`（ECharts，可联动列表，仅结构化 Tab）/ `ReportSection`（KPI 通栏；**hero** 热点|深度并排；趋势 **2×2**；风险通栏；`ReportRow` + `ImpactBadge` + `ReportEvidenceList`）。

## API 展示字段（数据处理在后端）

| 接口 | 前端直接展示的字段 |
|------|-------------------|
| `GET /api/structured` | `title`、`sourceUrl`（可选）、`oneLineSummary`、`topics`（中文）、`sentiment`（中文）、`eventTypeLabel`（中文）；`sentimentKey`、`eventType` 仅筛选/样式 |
| `GET /api/charts` | `topicDistribution[].label`、`eventTypeDistribution[].label`（中文） |
| `GET /api/report` | `generatedAt`（顶栏仅展示「生成于 …」，**不展示 runId**）；`hotspots[].summary` / `impactLevel`；`deepDives[].background` / `impactAnalysis` / `impactLevel`；`trends[].insight`；`risksOrOpportunities[].typeLabel` / `description`；`relatedNews` / `evidenceNews`：`{ title, sourceUrl? }[]` |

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

## 日报 Tab 版式（Agent 约束）

修改 `ReportSection` / 相关 CSS 时须满足：

| # | 约束 | 实现要点 |
|---|------|----------|
| 1 | **Hero 固定高 + 滚动** | 两列等高；`card-body` 固定高度（如 `22rem`）+ `overflow-y: auto`，内容多时在卡片内滚动 |
| 2 | **顶栏元信息** | 仅一行「生成于 {generatedAt}」+ KPI 胶囊；**禁止**展示 runId |
| 3 | **趋势不裁切** | 2×2、`align-items: start`；每格 `max-height`（如 `16rem`）+ `overflow-y: auto`，禁止 `height:100%` 拉伸裁切证据链 |
| 4 | **区块间距** | 外层 `report-grid` 用 **flex 列 + gap（2rem）** 堆叠 KPI/hero/趋势/风险；禁止 `height:100%` 导致与下行重叠 |
| 5 | **风险行标题** | `typeLabel` 作为 `ReportRow` **左侧标题**（徽章样式），与热点/深度标题左对齐；**禁止**仅把类型徽章放在 header 右侧且无标题 |

响应式：`≤960px` hero 与趋势改为单列，可去掉强制 `min-height`。

**自检**：宽屏下 hero 两卡底边对齐；趋势四格可读；风险条目标题在左、与节标题 `h3` 左缘对齐（同一 `ReportCard` padding）。
