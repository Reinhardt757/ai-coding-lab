# Daily AI Insight Engine（后端）

AI 舆情分析日报后端：分批 LLM 流水线 + REST API（默认端口 **3920**）。

## 快速开始

```bash
cd backend
# 新建 .env，配置 DEEPSEEK_API_KEY（见 docs/ai-usage.md）
npm install
npm run fetch:news   # 抓取最新 raw → data/raw/news_raw.json（需 Python3 + 外网）
npm run pipeline     # 默认先 fetch，再调 DeepSeek，生成 logs/<runId>/
npm run dev          # 启动 API
```

前端（仓库根目录）：`npm run dev:front` 或 `cd front && npm run dev`（Vite **5174**，proxy `/api` → 3920）。

## 文档

- [docs/architecture.md](docs/architecture.md)
- [docs/pipeline.md](docs/pipeline.md)
- [docs/ai-usage.md](docs/ai-usage.md)
- [docs/data-source.md](docs/data-source.md)

全仓 Agent 地图见仓库根 [AGENTS.md](../AGENTS.md)。

## 测试

```bash
npm test   # Vitest；单测 mock chatCompletion，不消耗 DeepSeek
```
