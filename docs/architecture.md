# 系统架构

## 模块划分

| 模块 | 路径 | 职责 |
| ---- | ---- | ---- |
| HTTP API | `backend/http/` | Hono REST，端口默认 **3920** |
| 抓取 | `backend/data/scripts/fetch_news.py` | 多源 RSS/API → `backend/data/raw/news_raw.json`（本地生成） |
| 流水线 | `backend/pipeline/` | fetch（默认）→ ingest → 逐条 extract → analyze → charts/report |
| Schema | `backend/schema/` | Zod 模型，与 Prompt 对齐 |
| 产出 | `backend/logs/<runId>/` | structured / analysis / charts / report / meta |
| LLM 审计 | `backend/logs/<runId>/llm/` | extract 轨迹、analyze-trace、extract-failed |
| Web 看板 | `front/` | React Dashboard，经 `/api` 只读展示 |

## 前后端边界

两个进程、一条 HTTP 边界：

```
浏览器 → front (:5174) → /api/* → backend (:3920) → 磁盘 + DeepSeek
```

- 前端（`front/`）**仅**通过 `/api/*` 访问后端，**不持有** DeepSeek Key
- Vite 将 `/api` 代理到 `http://localhost:3920`
- 进入场景策略：
  - **有**完整 `backend/logs/<runId>/` → `GET /api/meta` + 只读三件套，不重复 POST
  - **无**产出 → `POST /api/run` 得 runId → 轮询 `GET /api/run/status` → 拉 structured / charts / report
  - **刷新时仍在跑** → 优先恢复 `sessionStorage` 中的 runId 并轮询，不重复 POST（409 表示已有流水线在跑）

## 关键决策

- **分批 LLM**：禁止将 20 条全文一次性送入模型；extract 按条、analyze 仅吃结构化摘要（见 [ai-usage.md](ai-usage.md)）
- **DeepSeek**：`extract` / `analyze` 均经 `backend/pipeline/llm/deepseekClient` 真实 HTTP 调用
- **图表与日报分离**：话题/事件类型图表在结构化 Tab（`/api/charts`）；日报 Tab 为四节纯文字（`/api/report`）
- **Schema 驱动**：extract 输出经 Zod 校验，失败可重试一次后 quarantine

## 相关文档

- 流水线步骤：[pipeline.md](pipeline.md)
- Schema 设计：[schema-design.md](schema-design.md)
- 前端场景设计（开发用）：[front/spec/scenarios/daily-ai-insight/](../front/spec/scenarios/daily-ai-insight/)
