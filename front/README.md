# Daily AI Insight — 前端（Spec Coding）

规范驱动开发（SDD）下的 **Daily AI Insight** 场景：Dashboard 展示结构化结果、图表与 Markdown 日报。

**新会话入口**：仓库根 [`AGENTS.md`](../AGENTS.md) → 本包 [`AGENTS.md`](./AGENTS.md) → 按需 `@spec/scenarios/daily-ai-insight/...`。

## 快速开始

在仓库根安装依赖后：

```bash
npm install
npm run dev:front      # 或 cd front && npm run dev  →  http://localhost:5174
```

须同时启动后端：`npm run dev:backend`（API **3920**）。

```bash
npm run verify         # 含本包 lint / test / build 与 backend 测试
npm run test:e2e:install
npm run test:e2e       # 需 Chromium；会拉起 backend + front
```

## 关键路径

| 路径 | 说明 |
| ---- | ---- |
| [`AGENTS.md`](./AGENTS.md) | 前端 Spec 流程与挂载约定 |
| [`spec/constitution.md`](./spec/constitution.md) | 技术栈与禁止项 |
| [`spec/scenarios/daily-ai-insight/`](./spec/scenarios/daily-ai-insight/) | 本场景需求 / 设计 / AC |
| [`src/features/scenarios/daily-ai-insight/`](./src/features/scenarios/daily-ai-insight/) | 场景实现与 `dailyInsightClient` |
| [`tests/`](./tests/) | Vitest；集成测需后端 :3920 |
| [`tests/e2e/`](./tests/e2e/) | Playwright |
