# Schema 设计说明

## StructuredNewsItem

面向「单条新闻可检索、可聚合」的结构化抽取，而非整段摘要：

- `topics` / `eventType`：便于统计分布与筛选
- `entities` / `keyClaims`：保留可验证的事实点
- `sentiment` / `confidence`：支持图表与风险判断

## AnalysisResult

在全部 structured 摘要之上做 **一次** 跨条分析：

- `hotspots`：今日 Top 事件，带 `relatedNewsIds` 可追溯
- `trends`：按技术/应用/政策/资本维度归纳
- `risksOrOpportunities`：风险与机会提示
