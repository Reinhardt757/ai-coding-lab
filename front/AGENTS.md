# AGENTS — 前端（Spec Coding）

> 全仓：[`AGENTS.md`](../AGENTS.md)。本场景契约：[`spec/scenarios/daily-ai-insight/03-design.md`](spec/scenarios/daily-ai-insight/03-design.md)。  
> **Git**：未经维护者明确确认，**不要** `git commit`。

## 你在哪

- **栈**：Vite + React + TS（`package.json`）
- **入口**：`src/main.tsx` → `App.tsx` → `DailyAiInsightScenario`（场景自持页面壳）
- **本场景实现**：[`src/features/scenarios/daily-ai-insight/`](src/features/scenarios/daily-ai-insight/)
- **规范**：[`spec/`](spec/)（五步流程见 [`spec/README.md`](spec/README.md)）
- **测试**：[`tests/`](tests/)（Vitest）；[`tests/e2e/`](tests/e2e/)（Playwright，不在 `verify` 内）
- **共享**：[`src/shared/`](src/shared/)（不得 import 具体场景）

## Daily AI Insight（实现要点）

- **只消费 API 字段**，不做枚举→中文映射；`id` 仅作 React `key`。
- **轮询**：`runProgressiveDashboard`（1s）— status + structured / charts / report 独立就绪。
- **UI**：双 Tab（结构化 + ECharts 筛选列表 / 分析日报展板）；日报 Tab 未就绪置灰 + `title` 提示。日报版式约束见 03-design「日报 Tab 版式」。

后端 enrich 规则见 [`backend/AGENTS.md`](../backend/AGENTS.md) 与 03-design。

## 新场景题

1. `spec/constitution.md` + 本文件  
2. 复制 `spec/scenarios/_template/`  
3. 实现于 `src/features/scenarios/<id>/`，挂载到 `App.tsx`（勿删已有场景）

## 反馈环

- 改 `src/` 或 `tests/`（非 e2e）→ 根目录 `npm run verify`  
- 改 e2e → `npm run test:e2e`（先 `test:e2e:install`）

## 不要做的事

- Spec 层写实现细节；`04-specs` 不写代码方式；密钥入库；逻辑堆在 `App.tsx`。
