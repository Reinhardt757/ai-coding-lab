# 核心流程

## 流水线（[`pipeline/index.ts`](../pipeline/index.ts) · `runPipeline`）

0. **fetch**（抓取，默认开启）— 从多源 RSS/API 拉新闻，写入 `data/raw/news_raw.json`（见 [data/raw/DATA_SOURCES.md](../data/raw/DATA_SOURCES.md)）  
1. **ingest**（入库清洗）— 读 raw，去 HTML、截断正文至 `INGEST_MAX_CHARS`；对非量子位/arXiv 专源再按**标题优先** + 正文做 AI 关键词过滤（与 `fetch_news.py` 一致），得到逐条可送 extract 的形态  
2. **extract**（单条抽取）— 每条新闻调 1 次 DeepSeek，产出话题/情感/摘要等 JSON  
3. **validate**（校验）— 用 Zod 对照 `StructuredNewsItem` 检查字段是否合法；不通过则再调 1 次 extract，仍失败则记入 `logs/<runId>/llm/extract-failed-*.json`，不参与后续 analyze  
4. **writeStructured**（写结构化结果）— 校验通过的条目合并为 `logs/<runId>/structured.json`（含 ingest 原文 `title`/`url`）；同目录写入 `normalized.json` 作为当次 ingest 快照，供 API 解析标题时不依赖「当前 raw」  
5. **analyze**（跨条聚合）— 仅用各条摘要（非全文）调 1 次 DeepSeek，生成热点/趋势/风险  
6. **charts**（图表统计）— 由 structured 本地统计话题与事件类型分布，写入 `logs/<runId>/charts.json`，不再调模型  
7. **report**（日报生成）— 由 analysis 生成四节 `report.json`（API 用）与 `report.md`（人工样例）  
8. **meta**（运行元信息）— 记录 `runId`、条数、完成时间等，写入 `logs/<runId>/meta.json`（`generatedAt` 为 `YYYY-MM-DD HH:mm:ss` 本地时间）  

跳过抓取（须本地已有 `news_raw.json`）：`SKIP_NEWS_FETCH=1 npm run pipeline`  
仅抓取：`npm run fetch:news`

## 触发方式

- CLI：`npm run pipeline`（含 fetch + 流水线）
- HTTP：`POST /api/run`（202 异步，默认会先 fetch）或 `POST /api/run/sync`（调试用）

## 与 API 关系

| 文件 | GET 接口 | 说明 |
| ---- | -------- | ---- |
| `structured.json` | `/api/structured?runId=` | 返回前 `enrichStructuredForApi`（映射优先 `normalized.json` + 落盘 `title`） |
| `normalized.json` | （仅落盘，API 不直读） | 当次 run 的 ingest 快照，与 `structured` 同 runId 对齐 |
| `charts.json` | `/api/charts?runId=` | 返回前 `enrichChartsForApi`（中文 `label`，兼容旧英文落盘） |
| `analysis.json` + `structured.json` + `meta.json` | `/api/report?runId=` | 动态 `buildReportView`（四节文字 + `impactLevel` 规则抬档；不含图表字段） |
| `charts.json` | `/api/charts?runId=` | 结构化 Tab 图表专用 |
| `report.json` | （落盘样例） | 与 `/api/report` 同源写入，调试/演示用 |
| `report.md` | （仅落盘样例，API 不读） | |
| `meta.json` | `/api/meta`（最新完整 run） | |
| `analysis.json` | `/api/analysis?runId=` | 原始 analyze 结果 |

运行状态：`GET /api/run/status` 的 `progress` 在 extract 阶段递增 `current/total`。
