# Daily AI Insight Engine

多源 AI 资讯 → 结构化抽取 → 聚合日报 → Web 看板。本仓库为 **前后端分离** 的笔试 MVP：`backend/` 负责抓取与 DeepSeek 流水线 + REST API；`front/` 负责 Spec 驱动场景与 Dashboard 展示。

## 能做什么

- **数据采集**：Python 脚本从 Hacker News、arXiv、知乎热榜、Product Hunt、TechCrunch/The Verge、量子位、机器之心等拉取 AI 相关条目（每源最多 **10** 条），合并去重后默认保留最新 **80** 条，写入 `backend/data/raw/news_raw.json`（本地生成，不入库）。
- **分批 LLM**：对每条新闻做 **extract**（结构化字段 + Zod 校验，失败可重试后记入 `logs/<runId>/llm/extract-failed-*.json`），再 **一次 analyze** 生成热点、趋势与风险/机会；禁止把全文一次性塞进模型。
- **产出物**：`backend/logs/<runId>/` 下的 `structured.json`、`charts.json`、`report.json`（API 用）、`report.md`（人工/样例）、`meta.json`（及 `analysis.json`）；LLM 审计在同级 `llm/` 目录。
- **Web 看板**：结构化列表、话题/事件类型分布图、四节结构化日报（今日热点、深度总结、趋势判断、风险与机会）。

## 使用路径（进入场景）

1. **已有产出**：`GET /api/meta` 能解析到最新完整 run 时，前端 **只读** `GET /api/*?runId=`，不重复调用 DeepSeek。
2. **无产出或强制重跑**：进入页面后触发 `POST /api/run`，轮询 `GET /api/run/status` 直至 `done`，再加载 Dashboard。
3. **刷新时后端仍在跑**：仅轮询状态，不重复 POST（409 表示已有流水线在跑）。

## 快速开始

**环境**：Node 18+（推荐 22）、Python 3（抓取脚本）、可访问外网；在 `backend/.env` 配置 `DEEPSEEK_API_KEY`（见 [backend/docs/ai-usage.md](backend/docs/ai-usage.md)）。

在仓库根目录安装依赖（`front`、`backend` workspace）：

```bash
npm install
```

**终端 1 — 后端 API（3920）**

```bash
npm run dev:backend
# 或：cd backend && npm run dev
```

**终端 2 — 前端（5174，/api 代理到 3920）**

```bash
npm run dev:front
# 或：cd front && npm run dev
```

浏览器打开 [http://localhost:5174](http://localhost:5174)。

**可选 — 命令行跑一整轮流水线**（先抓取再调 DeepSeek，耗时较长）：

```bash
npm run pipeline:daily
# 或：cd backend && npm run fetch:news && npm run pipeline
```

## 数据与条数说明

| 阶段 | 说明 |
| ---- | ---- |
| 抓取上限 | `backend/data/scripts/fetch_news.py` 中 `per_source_limit = 10`，合并后最多 80 条 |
| 结构化条数 | 等于 extract 成功条数；校验仍失败计入 `quarantineCount`，不计入 Dashboard |
| 样例产出 | 仓库可含 `backend/logs/<runId>/` demo，便于无 Key 时预览 UI |

详情见 [backend/docs/data-source.md](backend/docs/data-source.md)。

## API 一览（端口 3920）

| 方法 | 路径 | 用途 |
| ---- | ---- | ---- |
| GET | `/api/health` | 存活探针 |
| GET | `/api/meta` | 最近一次 runId、条数、时间 |
| GET | `/api/structured` | 逐条结构化结果 |
| GET | `/api/charts` | 图表聚合数据 |
| GET | `/api/report` | 四节结构化日报 JSON（`ReportView`） |
| GET | `/api/analysis` | 原始分析 JSON（Dashboard 未直接使用） |
| GET | `/api/run/status` | 流水线状态与进度 |
| POST | `/api/run` | 异步触发整轮流水线（202） |
| POST | `/api/run/sync` | 同步跑完（调试用） |

## 文档索引

| 文档 | 内容 |
| ---- | ---- |
| [backend/docs/architecture.md](backend/docs/architecture.md) | 模块划分与前后端边界 |
| [backend/docs/pipeline.md](backend/docs/pipeline.md) | 流水线步骤与触发方式 |
| [backend/docs/ai-usage.md](backend/docs/ai-usage.md) | DeepSeek、Prompt、重试与优化 |
| [backend/docs/data-source.md](backend/docs/data-source.md) | 数据源与选取理由 |
| [backend/README.md](backend/README.md) | 后端包内快速命令 |
| [AGENTS.md](AGENTS.md) | **Agent / 协作者项目地图**（目录、任务导航、测试与 Git 约定） |

## 维护者

- 提交前门禁：`npm run verify`（Husky `pre-commit`；详见 [AGENTS.md](AGENTS.md)）。
- **Git**：助手默认不代你 `git commit`；需你明确确认后再提交。
