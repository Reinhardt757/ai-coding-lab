# AGENTS — 后端（Daily AI Insight Engine）

> 全仓地图：[`AGENTS.md`](../AGENTS.md)。流水线步骤与落盘↔API 对照：[`docs/pipeline.md`](../docs/pipeline.md)。  
> **Git**：未经维护者明确确认，**不要** `git commit`。

## 入口

| 项 | 路径 |
| -- | ---- |
| HTTP | [`http/index.ts`](http/index.ts) → [`http/routes.ts`](http/routes.ts) |
| 流水线 | [`pipeline/index.ts`](pipeline/index.ts) · `runPipeline` |
| 配置 | [`pipeline/config.ts`](pipeline/config.ts)、[`backend/.env`](.env) |
| Zod | [`schema/`](schema/) |
| 笔试长文 | [`docs/`](../docs/) |

**边界**：仅本包持 DeepSeek Key；analyze 不得塞全文；标题映射用当次 [`normalized.json`](pipeline/index.ts) 快照，勿仅用当前 `news_raw.json` 解析历史 run。

## REST API（[`routes.ts`](http/routes.ts)）

| 方法 | 路径 | 说明 |
| ---- | ---- | ---- |
| GET | `/api/meta` | 最新完整 run（冷启动） |
| GET | `/api/structured?runId=` | enrich 后列表（中文标签 + title/sourceUrl） |
| GET | `/api/charts?runId=` | 话题/事件类型分布 |
| GET | `/api/report?runId=` | 四节日报 + 证据链 |
| GET | `/api/analysis?runId=` | 原始 analysis |
| GET | `/api/run/status?runId=` | `progress.phase`: `extract` \| `analyze` |
| POST | `/api/run` | 202 异步；**409** = 已在跑 |
| POST | `/api/run/sync` | 同步调试 |

`running` 且为当前 runId 时，artifact GET 为 **404**（供前端轮询）。状态：[`runState.ts`](http/runState.ts)（单进程内存）。

## 改代码时打开哪

| 改什么 | 路径 |
| ------ | ---- |
| 阶段顺序 / 落盘 | `pipeline/index.ts`、`pipeline/steps/` |
| Prompt | `pipeline/prompts/`、`pipeline/llm/` |
| 中文标签 / 标题 | `pipeline/util/reportLabels.ts` |
| 路由 | `http/routes.ts` |
| 字段定义 | `schema/` |
| 抓取 | `data/scripts/fetch_news.py` |
| 单测 | `tests/`（mock `chatCompletion`；`PIPELINE_LOGS_DIR` 勿污染 demo run） |

维护脚本：[`scripts/refresh-demo-run.ts`](scripts/refresh-demo-run.ts)（勿把失败解析的 `title` 写成 `undefined`）。

## 命令与测试

包内命令见 [`README.md`](README.md)。仓库根：`npm run dev:backend`、`npm run pipeline:daily`、`npm run verify`。

编码清单：[`AGENT-CODING-CHECKLIST.md`](../AGENT-CODING-CHECKLIST.md)。

## 不要做的事

- Key / 全文进 analyze / 未经确认提交 demo `logs/` 大 diff — 同全仓约定。
