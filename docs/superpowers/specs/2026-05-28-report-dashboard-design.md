# 分析日报 Tab · 数据展板（方案二）

## 范围

整个「分析日报」Tab：顶栏 KPI、四节 `ReportCard`、统一 `ReportRow` 与底部证据列表。

## 组件

| 组件 | 职责 |
| ---- | ---- |
| `ReportDashboardHeader` | `generatedAt`、`runId`、热点/深度/趋势/风险 KPI |
| `ReportCard` | 节标题 + `variant` 色条 |
| `ReportRow` | 排名、标题、影响徽章、正文、元信息 |
| `ImpactBadge` | `impactLevel` → 高/中/低 |
| `ReportEvidenceList` | `relatedNews` / `evidenceNews` 芯片列表 |

## 数据

仅 `GET /api/report` 现有字段；热点区展示已有 `impactLevel`。

## 布局（hero_split）

- KPI 通栏（仅「生成于 …」，无 runId）；热点 | 深度 固定高可滚动；趋势 2×2 单格 `max-height` 可滚动；风险通栏；`≤960px` 单列回退。
- 风险条目：`typeLabel` 左对齐标题，非右上角孤悬徽章。
- `App` 直挂场景，无 `LabShell`；页面 `max-width: 1280px`。

## 非目标

锚点联动、手风琴、暗色主题、ECharts。
