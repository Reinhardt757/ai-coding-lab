# Daily AI Insight Engine

多源 AI 资讯 → 结构化抽取 → 聚合日报 → Web 看板（`backend/` + `front/` 分离 MVP）。

## 能做什么

- **采集**：多源 RSS/API → `backend/data/raw/news_raw.json`（本地生成，见 [data-source.md](docs/data-source.md)）
- **LLM**：逐条 extract + 一次 analyze（禁止全文一次性进模型，见 [ai-usage.md](docs/ai-usage.md)）
- **产出**：`backend/logs/<runId>/`（structured、charts、report、meta 等）
- **看板**：结构化列表、话题/事件类型图、四节日报

进入场景：有完整 run 则只读 API；否则 `POST /api/run` 后轮询（409 表示已在跑）。编排细节见 [AGENTS.md](AGENTS.md#数据流与边界)。

## 快速开始

**环境**：Node 18+、Python 3、外网；`backend/.env` 配置 `DEEPSEEK_API_KEY`。

```bash
npm install
npm run dev:backend    # :3920
npm run dev:front      # :5174
```

浏览器：[http://localhost:5174](http://localhost:5174)

可选整轮流水线：`npm run pipeline:daily`

## 数据条数

| 项 | 说明 |
| -- | ---- |
| 抓取 | 每源最多 10 条，合并后最多约 80 条 |
| 展示 | extract 成功条数；失败计入 quarantine |

## API（3920）

| 方法 | 路径 |
| ---- | ---- |
| GET | `/api/meta`、`/api/structured`、`/api/charts`、`/api/report`、`/api/analysis`、`/api/run/status` |
| POST | `/api/run`（202）、`/api/run/sync` |

参数与 enrich 行为见 [docs/pipeline.md](docs/pipeline.md)、[backend/AGENTS.md](backend/AGENTS.md)。

## 文档

**阅卷**：[docs/README.md](docs/README.md)（第七章对照）

| 文档 | 内容 |
| ---- | ---- |
| [architecture.md](docs/architecture.md) | 架构与边界 |
| [pipeline.md](docs/pipeline.md) | 流水线步骤 |
| [ai-usage.md](docs/ai-usage.md) | LLM 与 Prompt |
| [data-source.md](docs/data-source.md) | 数据源 |
| [schema-design.md](docs/schema-design.md) | Schema |
| [output-sample.md](docs/output-sample.md) | 日报样例 |

**协作**：[AGENTS.md](AGENTS.md) · [front/AGENTS.md](front/AGENTS.md) · [backend/AGENTS.md](backend/AGENTS.md)

## 维护

- 提交前：`npm run verify`（Husky pre-commit）
- Git：助手默认不代 `git commit`
