# 核心流程

## 流水线（`runPipeline`）

0. **fetch**（默认开启）— `python3 data/scripts/fetch_news.py` → `data/raw/news_raw.json`（见 [data/raw/DATA_SOURCES.md](../data/raw/DATA_SOURCES.md)）  
1. **ingest** — 读 `data/raw/news_raw.json`，清洗 HTML、截断至 `INGEST_MAX_CHARS`  
2. **extract** — 每条 1 次 DeepSeek  
3. **validate** — Zod；失败重试后 quarantine  
4. **writeStructured** — `output/structured.json`  
5. **analyze** — 1 次 DeepSeek 聚合  
6. **charts** — `output/charts.json`  
7. **report** — `output/report.md`（四节固定标题）  
8. **meta** — `output/meta.json`  

跳过抓取（须本地已有 `news_raw.json`）：`SKIP_NEWS_FETCH=1 npm run pipeline`  
仅抓取：`npm run fetch:news`

## 触发方式

- CLI：`npm run pipeline`（含 fetch + 流水线）
- HTTP：`POST /api/run`（202 异步，默认会先 fetch）或 `POST /api/run/sync`（调试用）

## 与 API 关系

| 文件 | GET 接口 |
| ---- | -------- |
| `structured.json` | `/api/structured` |
| `charts.json` | `/api/charts` |
| `report.md` | `/api/report` |
| `meta.json` | `/api/meta` |
| `analysis.json` | `/api/analysis`（前端 MVP 可不调用） |

运行状态：`GET /api/run/status` 的 `progress` 在 extract 阶段递增 `current/total`。
