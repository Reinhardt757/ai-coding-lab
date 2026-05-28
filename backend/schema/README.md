# Schema 设计说明

## StructuredNewsItem

面向「单条新闻可检索、可聚合」的结构化抽取，而非整段摘要：

- `title`（可选落盘）：**原文标题**，来自 ingest/RSS；由 pipeline 写入，**不得**用大模型 `oneLineSummary` 顶替；同 run 另有 `normalized.json` 快照供 API 解析
- `url`（可选落盘）：**原文链接**；API 输出字段名为 `sourceUrl`
- `oneLineSummary`：**大模型单行摘要**（展示为「描述」）
- `topics` / `eventType`：便于图表统计（话题分布、事件类型分布）与筛选；API 另返回 `eventTypeLabel`（中文）；情感用于列表与图表
- `entities` / `keyClaims`：保留可验证的事实点；analyze payload 会带上截断后的 `keyClaims`
- `sentiment` / `confidence`：支持图表与风险判断

## AnalysisResult

在全部 structured 摘要之上做 **一次** 跨条分析（`output/analysis.json`，`GET /api/analysis`）：

- `hotspots`：今日 Top 事件短摘要，带 `relatedNewsIds`、`impactLevel?`
- `deepDives`（推荐）：与热点对齐的 `background` + `impactAnalysis`；旧落盘可无，由 `buildReportView` 回退
- `trends`：技术/应用/政策/资本四维洞察 + `evidenceNewsIds`
- `risksOrOpportunities`：风险与机会提示

## ReportView

由 `buildReportView` 从 `AnalysisResult` + `structured` 生成（`report.json`，`GET /api/report`）：

- 四节：`hotspots`、`deepDives`（背景+影响+`impactLevel`）、`trends`、`risksOrOpportunities`
- `impactLevel`：模型输出后经 `pipeline/util/impactLevel.ts` 按关联条金融信号抬档
- `relatedNews` / `evidenceNews`：`{ title, sourceUrl? }[]`，最多 3 条
- `risksEmpty`：无风险/机会时前端展示兜底文案
- 图表仅在 `/api/charts` 与结构化 Tab 展示，**不**嵌入 ReportView
- `report.md` 与 ReportView 同源，仅落盘样例，API 不读 md
