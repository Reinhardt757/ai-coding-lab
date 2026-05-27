# Behavior — Daily AI Insight

## AC-1 有产出只读

- **Given** `hasValidOutput()` 为 true  
- **When** `startOrResumeDailyRun()`  
- **Then** 不调用 `POST /api/run`，返回 dashboard

## AC-2 展示三件套

- **Given** 后端 `output/` 已有产出（真实 API）  
- **When** 场景渲染完成  
- **Then** 可见结构化摘要、图表区、报告四节标题之一
