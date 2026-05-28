# AGENTS — 全仓项目地图（Daily AI Insight）

> **新会话先读本文件**，再按需打开子包 AGENTS 或 `docs/`。  
> **Git**：未经维护者明确确认，**不要** `git commit`。

## 文档分工（避免重复读）

| 文件                                     | 给谁      | 写什么                                      |
| ---------------------------------------- | --------- | ------------------------------------------- |
| [`README.md`](README.md)                 | 人        | 产品能力、快速开始、API 一览、笔试文档索引  |
| **本文件**                               | Agent     | 全仓边界、数据流、跨包任务导航、命令与测试  |
| [`backend/AGENTS.md`](backend/AGENTS.md) | Agent     | 后端入口、REST、改码路径                    |
| [`front/AGENTS.md`](front/AGENTS.md)     | Agent     | Spec 流程、前端目录与 Daily Insight UI 约定 |
| [`docs/pipeline.md`](docs/pipeline.md)   | 人 / 阅卷 | 流水线 0～8 步、落盘文件↔API                |
| [`docs/README.md`](docs/README.md)       | 阅卷      | 第七章对照表                                |

## 你在哪

| 包   | 路径                   | 职责                                                                                                          |
| ---- | ---------------------- | ------------------------------------------------------------------------------------------------------------- |
| 后端 | [`backend/`](backend/) | 抓取、`runPipeline`、DeepSeek、`logs/<runId>/`、REST **3920** → 详见 [`backend/AGENTS.md`](backend/AGENTS.md) |
| 前端 | [`front/`](front/)     | Spec + Dashboard，仅 `/api` → 详见 [`front/AGENTS.md`](front/AGENTS.md)                                       |

## 数据流与边界

```mermaid
flowchart TB
  Browser["浏览器"]
  subgraph Front ["front · :5174"]
    UI[DailyAiInsightScenario]
    Client["api/index"]
    Proxy["Vite proxy /api → :3920"]
    UI --> Client
    Client --> Proxy
  end
  subgraph Backend ["backend · :3920"]
    REST[Hono REST]
    Disk[("logs/runId/")]
    Pipeline[runPipeline]
    LLM[extract + analyze]
    REST -->|"GET 只读"| Disk
    REST -->|"POST /api/run"| Pipeline
    Pipeline --> Disk
    Pipeline --> LLM
  end
  DS[(DeepSeek · Key 在 backend/.env)]
  Browser --> UI
  Proxy --> REST
  LLM --> DS
```

1. 有完整 run → `GET /api/meta` + `GET /api/*?runId=`，不调 LLM。
2. 无产出 → `POST /api/run` → 轮询 `GET /api/run/status` → `done` 后拉 structured / charts / report。
3. **409** = 已在跑，只轮询、勿重复 POST。
4. 前端不得直连 DeepSeek。

## 按任务导航

| 任务                        | 打开                                                                     |
| --------------------------- | ------------------------------------------------------------------------ |
| 改抓取 / raw                | `backend/data/scripts/fetch_news.py`、`backend/data/raw/DATA_SOURCES.md` |
| 改 extract / analyze Prompt | `backend/pipeline/prompts/`、`backend/pipeline/llm/`                     |
| 改 REST                     | `backend/http/routes.ts`                                                 |
| 改进度 / 轮询 / Tab         | `front/.../api/index.ts`、`progressiveDashboard.ts`、`DailyAiInsightScenario.tsx` |
| 改列表 / 图表 / 日报 UI     | `StructuredList/`、`ChartsSection/`、`ReportSection/`                    |
| 改联调测                    | `front/tests/helpers/dailyApiIntegration.ts`                             |

## 命令

```bash
npm install
npm run dev:backend      # :3920
npm run dev:front        # :5174，proxy /api → 3920
npm run pipeline:daily   # 需 DEEPSEEK_API_KEY
npm run verify           # front 门禁 + backend 测试
```

包内命令：[`backend/README.md`](backend/README.md)、[`front/README.md`](front/README.md)。

## 测试

| 范围             | 要点                                            |
| ---------------- | ----------------------------------------------- |
| backend          | Vitest，mock LLM；`PIPELINE_LOGS_DIR` 隔离 logs |
| front 单测       | mock，不启 3920                                 |
| front 集成 / E2E | 需后端 + 完整 run；E2E 不在 `verify` 内         |

## 编码与 Git

[`AGENT-CODING-CHECKLIST.md`](AGENT-CODING-CHECKLIST.md) · [`.cursor/rules/ai-coding-lab-checklist.mdc`](.cursor/rules/ai-coding-lab-checklist.mdc)
