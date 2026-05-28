# 核心流程

## 流水线（[`backend/pipeline/index.ts`](../backend/pipeline/index.ts) · `runPipeline`）

0. **fetch** — 写入 `backend/data/raw/news_raw.json`（[DATA_SOURCES.md](../backend/data/raw/DATA_SOURCES.md)）  
1. **ingest** — 清洗截断；非专源 AI 关键词过滤  
2. **extract** — 每条 1 次 DeepSeek  
3. **validate** — Zod；失败重试 1 次，仍失败 → `llm/extract-failed-*.json`  
4. **writeStructured** — `structured.json`（含 `title`/`url`）+ `normalized.json`（ingest 快照）  
5. **analyze** — 全批 1 次，仅用摘要  
6. **charts** — 本地统计 → `charts.json`  
7. **report** — `report.json` / `report.md`  
8. **meta** — `meta.json`  

`SKIP_NEWS_FETCH=1 npm run pipeline` 跳过抓取；仅抓取：`npm run fetch:news`（在 `backend/`）。

## 触发

- CLI：`npm run pipeline:daily`
- HTTP：`POST /api/run`（202）/ `POST /api/run/sync`

## 落盘 ↔ API

| 文件 | GET 接口 | 说明 |
| ---- | -------- | ---- |
| `structured.json` | `/api/structured?runId=` | enrich 后返回 |
| `normalized.json` | — | 当次 ingest 快照（标题映射） |
| `charts.json` | `/api/charts?runId=` | 话题/事件类型分布 |
| `analysis.json` + structured + meta | `/api/report?runId=` | 动态 `buildReportView` |
| `report.json` | — | 落盘样例 |
| `report.md` | — | 人工样例，API 不读 |
| `meta.json` | `/api/meta` | 最新完整 run |
| `analysis.json` | `/api/analysis?runId=` | 原始 JSON |

`GET /api/run/status`：`progress` 在 extract 阶段递增 `current/total`。

前端编排与 Tab 见 [front/spec/scenarios/daily-ai-insight/03-design.md](../front/spec/scenarios/daily-ai-insight/03-design.md)。
