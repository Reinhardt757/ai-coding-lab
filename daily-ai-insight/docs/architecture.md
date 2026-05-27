# 系统架构

## 模块划分

| 模块 | 路径 | 职责 |
| ---- | ---- | ---- |
| HTTP API | `server/` | Hono REST，端口默认 **3920** |
| 抓取 | `data/scripts/fetch_news.py` | 多源 RSS/API → `data/raw/news_raw.json`（本地生成） |
| 流水线 | `pipeline/` | fetch（默认）→ ingest → 逐条 extract → analyze → charts/report |
| Schema | `schema/` | Zod 模型，与 Prompt 对齐 |
| 产出 | `output/` | structured / analysis / charts / report / meta |
| 日志 | `logs/<runId>/` | 逐条 extract 与一次 analyze 记录 |

## 与前端边界

- 前端（`packages/02-spec-coding`）仅通过 `/api/*` 访问，**不持有** DeepSeek Key
- Vite 将 `/api` 代理到 `http://localhost:3920`
- 进入场景按 §1.5：有 `output` 则只读展示，否则 `POST /api/run` 启动一整轮流水线（后端 **N+1 次 LLM**）

## 关键决策

- **分批 LLM**：禁止将 20 条全文一次性送入模型；extract 按条、analyze 仅吃结构化摘要
- **DeepSeek**：`extract` / `analyze` 均经 `deepseekClient` 真实 HTTP 调用（见 `ai-usage.md`）
