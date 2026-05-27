# Requirements — Daily AI Insight

## 用户故事

作为分析人员，我希望进入场景后自动获取或生成 AI 舆情日报，以便快速查看结构化新闻、图表与四节分析报告。

## 验收标准

1. **Given** 后端已有完整 `logs/<runId>/` **When** 打开场景 **Then** 直接展示三件套，且不重复 POST。
2. **Given** 无有效 run **When** 打开场景 **Then** `POST /api/run` 得 runId，轮询 `GET /api/run/status?runId=` 至完成，再拉三件套。
3. **Given** 流水线完成 **When** 查看页面 **Then** 可见 StructuredList、图表、含四节标题的报告。

## 业务规则

- 前端不持有 LLM Key；编排逻辑见计划 §1.5。
