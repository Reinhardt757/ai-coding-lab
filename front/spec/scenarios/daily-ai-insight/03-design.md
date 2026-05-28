# Design — Daily AI Insight

## 架构

- 只读 API：`/api/meta`（最新完整 run）、`/api/structured|charts|report?runId=`、`/api/run/status?runId=`；触发：`POST /api/run` 返回 runId。
- Vite proxy `/api` → `localhost:3920`。

## 组件

- `DailyAiInsightScenario`：mount 调用 `startOrResumeDailyRun`。
- `StructuredList` / `ChartsSection` / `ReportSection`（`GET /api/report` 返回 `ReportView` JSON，按四节字段渲染，不解析 Markdown）。

## API 展示字段（数据处理在后端）

| 接口 | 前端直接展示的字段 |
|------|-------------------|
| `GET /api/structured` | `title`、`sourceUrl`（可选）、`oneLineSummary`、`topics`（中文）、`sentiment`（中文）；`sentimentKey` 仅 CSS |
| `GET /api/charts` | `topicDistribution[].label`、`eventTypeDistribution[].label`（中文） |
| `GET /api/report` | `relatedNews` / `evidenceNews`：`{ title, sourceUrl? }[]`，无 raw id |

前端禁止维护枚举→中文映射表；旧 run 由后端 `enrich*` / `mergeStructuredTitles` 在返回前处理。

## 运行态 / 轮询

| viewState | 触发 | UI |
|-----------|------|-----|
| `loading` | 只读拉取已有 run 三件套 | 三列布局；结构化占位「正在加载结果…」 |
| `running` | `POST /api/run` 或恢复 running run | 无顶栏步骤条；extract 进度在「结构化结果」标题下（`formatStructuredExtractProgress`） |
| `ready` | 三件套均已拉取（或冷启动只读） | 三列 Dashboard 全量展示 |
| `running` + 部分区块 | 独立 GET 已 200 | 已就绪区块展示数据，其余 `SectionPlaceholder` |
| `error` | 失败且无产出 / 网络错误 | 错误提示 + 重试 |

**流水线阶段**（与 `GET /api/run/status` 的 `progress.phase` 一致，不含 fetch/ingest）：`extract`（结构化抽取，进度文案在结构化区块）、`analyze`（聚合分析，图表/日报占位为 loading）。

实现：`runProgressiveDashboard` 四路独立轮询 → [`runStatusDisplay.ts`](../../../src/features/scenarios/daily-ai-insight/runStatusDisplay.ts) → [`DailyAiInsightScenario.tsx`](../../../src/features/scenarios/daily-ai-insight/DailyAiInsightScenario.tsx)。

**渐进展示（方案 A）**：`running` 时即可渲染三列布局；`structured.json` 落盘后先显示虚拟列表；`charts` / `report` 各自 404→200 后独立请求展示，未就绪显示 `SectionPlaceholder`。占位文案与 `progress.phase` 对齐：第 1 步（extract）时图表/日报为「等待…」（`pending`），第 2 步（analyze）方为「正在生成…」（`loading`）。

**结构化列表**：固定视口高度（`min(420px, 55vh)`）+ `@tanstack/react-virtual` 虚拟滚动。

## 错误态

- 无法连接后端：提示启动 `backend` 下 `npm run dev`（端口 3920）。
- `failed` 且无 output：Error + 重新生成。
