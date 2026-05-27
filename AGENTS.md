# AGENTS — 全仓项目地图（Daily AI Insight）

> **新会话先读本文件**，再按需打开子目录文档或源码。  
> **Git**：未经维护者明确确认，**不要**执行 `git commit`（可先汇总变更并给出建议的提交说明）。

## 你在哪

本仓库 **仅** 承载 **Daily AI Insight Engine** 笔试 MVP：

| 包 | 路径 | 职责 |
| -- | ---- | ---- |
| 后端 | [`backend/`](backend/) | 抓取、[`pipeline/index`](backend/pipeline/index.ts)（`runPipeline`）、DeepSeek、写 `logs/<runId>/`、Hono REST **3920** |
| 前端 | [`front/`](front/) | Spec 场景 + Dashboard + `LabShell`；**仅** 通过 `/api` 访问后端，**不持有** API Key |

## 数据流与边界

两个进程、一条 HTTP 边界：**浏览器只访问 front；front 只访问 backend 的 `/api`；backend 内部才碰磁盘与 DeepSeek。**

```mermaid
flowchart TB
  subgraph Front ["front · :5174"]
    UI[DailyAiInsightScenario]
    Client[dailyInsightClient]
    UI --> Client
  end

  Client <-->|"HTTP /api/*\nVite proxy → 3920"| REST

  subgraph Backend ["backend · :3920"]
    REST[Hono REST]
    State[runState]
    REST --- State
    REST -->|"GET 读盘"| DiskOut[("logs/runId/")]
    REST -->|"POST /api/run"| Pipeline[runPipeline]

    Pipeline --> DiskOut
    Pipeline --> DiskRaw[("data/raw/")]
    Pipeline --> LLM[extract + analyze]
  end

  DS[(DeepSeek)]
  LLM -->|"Key 在 backend/.env"| DS
```

**前后端怎么连（按时间序）：**

1. 用户打开 `http://localhost:5174` → `DailyAiInsightScenario` 挂载 → `dailyInsightClient` 请求同源 `/api/*`（Vite 把 `/api` 转到 `http://localhost:3920`）。
2. **有** 完整 run → `GET /api/meta` 取 runId，再 `GET /api/*?runId=` 读 `logs/<runId>/`，**不调** LLM。
3. **无** 产出 → `POST /api/run` 得 runId → 轮询 `GET /api/run/status?runId=` → `done` 后拉三件套（同 runId）。
4. `front/` **不得**直连 DeepSeek；Key 仅在 `backend/.env`。

- **进入场景策略（§1.5）**：对应上面 2 / 3；`409` 表示已在跑，只轮询 status、勿重复 POST。

## 目录地图

| 路径 | 职责 | 何时改 |
| ---- | ---- | ------ |
| [`backend/pipeline/`](backend/pipeline/) | **`index.ts`** 入口、`runPipeline`；ingest、extract、analyze、charts、report | 改流水线步骤、并发、缓存 |
| [`backend/pipeline/llm/`](backend/pipeline/llm/) | `deepseekClient`、Prompt 组装 | 改模型调用、重试、JSON 解析 |
| [`backend/pipeline/prompts/`](backend/pipeline/prompts/) | extract/analyze 系统与用户 Prompt | 改提示词 |
| [`backend/http/`](backend/http/) | Hono `routes`、`runState` | 改 API 契约或进程内状态 |
| [`backend/schema/`](backend/schema/) | Zod 模型 | 改结构化字段定义 |
| [`backend/data/scripts/`](backend/data/scripts/) | `fetch_news.py` | 改数据源、条数上限 |
| [`backend/data/raw/`](backend/data/raw/) | `news_raw.json`（gitignore）、`DATA_SOURCES.md` | 文档或本地 raw |
| [`backend/logs/`](backend/logs/) | 每轮 `logs/<runId>/` 产出 + `llm/` 审计 | 联调样例可提交单个 demo run |
| [`backend/docs/`](backend/docs/) | 架构、pipeline、AI 用法、数据源 | 改说明文档 |
| [`backend/tests/`](backend/tests/) | Vitest；mock `chatCompletion` | 改后端单测 |
| [`front/src/features/scenarios/daily-ai-insight/`](front/src/features/scenarios/daily-ai-insight/) | 场景 UI、`dailyInsightClient` | 改 Dashboard、编排逻辑 |
| [`front/spec/scenarios/daily-ai-insight/`](front/spec/scenarios/daily-ai-insight/) | 需求、设计、AC | 改 Spec / 验收口径 |
| [`front/tests/`](front/tests/) | Vitest、Playwright E2E | 改前端测试 |
| [`front/src/shared/LabShell/`](front/src/shared/LabShell/) | 页面壳（内联） | 改全局布局壳（慎用） |

## 按任务导航

| 任务 | 优先打开 |
| ---- | -------- |
| 改抓取源 / 条数 | [`backend/data/scripts/fetch_news.py`](backend/data/scripts/fetch_news.py)、[`backend/data/raw/DATA_SOURCES.md`](backend/data/raw/DATA_SOURCES.md) |
| 改单条结构化 Prompt | [`backend/pipeline/prompts/extract.*.md`](backend/pipeline/prompts/)、[`backend/pipeline/llm/extract.ts`](backend/pipeline/llm/extract.ts) |
| 改聚合日报 Prompt | [`backend/pipeline/prompts/analyze.*.md`](backend/pipeline/prompts/)、[`backend/pipeline/llm/analyze.ts`](backend/pipeline/llm/analyze.ts) |
| 改 REST 接口 | [`backend/http/routes.ts`](backend/http/routes.ts) |
| 改前端进入场景 / 轮询 | [`front/src/features/scenarios/daily-ai-insight/api/dailyInsightClient.ts`](front/src/features/scenarios/daily-ai-insight/api/dailyInsightClient.ts)、[`DailyAiInsightScenario.tsx`](front/src/features/scenarios/daily-ai-insight/DailyAiInsightScenario.tsx) |
| 改列表 / 图表 / 报告 UI | [`StructuredList/`](front/src/features/scenarios/daily-ai-insight/StructuredList/)、[`ChartsSection/`](front/src/features/scenarios/daily-ai-insight/ChartsSection/)、[`ReportSection/`](front/src/features/scenarios/daily-ai-insight/ReportSection/) |
| 改联调 / 集成测 | [`front/tests/helpers/dailyApiIntegration.ts`](front/tests/helpers/dailyApiIntegration.ts)、[`front/vite.config.ts`](front/vite.config.ts)（`VITE_DAILY_API_BASE`） |

## 命令速查（仓库根）

```bash
npm install
npm run dev:backend      # API :3920
npm run dev:front       # Vite :5174，proxy /api → 3920
npm run pipeline:daily  # backend 内 fetch + 流水线（需 DEEPSEEK_API_KEY）
npm run test:daily      # backend Vitest
npm run verify          # front 门禁 + backend 测试
```

在子目录等价命令见 [`backend/README.md`](backend/README.md)、[`front/README.md`](front/README.md)。

## 测试策略

| 范围 | 方式 | 注意 |
| ---- | ---- | ---- |
| `backend` | Vitest，mock `chatCompletion` | 单测设 `PIPELINE_LOGS_DIR`，勿污染提交的 demo run |
| `front` 单测 | props / mock，不启 3920 | 组件测在 `tests/features/scenarios/daily-ai-insight/` |
| `front` 集成 | 直连 `http://127.0.0.1:3920` | 需后端已启且 `logs/` 有完整 run；`running` 时可能超过默认 5s 用例超时 |
| E2E | Playwright，`webServer` 启 backend + front | 见 [`front/playwright.config.ts`](front/playwright.config.ts) |

## 编码与 Git

- 实现或审阅 TS/TSX 前阅读 [`AGENT-CODING-CHECKLIST.md`](AGENT-CODING-CHECKLIST.md)。
- 根 [`.cursor/rules/ai-coding-lab-checklist.mdc`](.cursor/rules/ai-coding-lab-checklist.mdc) 作用于 `front/src`、`backend` 源码。
- **不要**代维护者 `git commit`；可给出 `git status` 与建议说明。

## 子地图

| 主题 | 文档 |
| ---- | ---- |
| 前端 Spec 五步、constitution、`LabShell` 挂载 | [`front/AGENTS.md`](front/AGENTS.md) |
| 后端包内安装与脚本 | [`backend/README.md`](backend/README.md) |
| 产品功能与快速上手（给人看） | [`README.md`](README.md) |
