# Daily AI Insight Engine

AI 舆情分析日报后端：分批 LLM 流水线 + REST API（默认端口 **3920**）。

## 快速开始

```bash
cd daily-ai-insight
# 新建 .env，配置 DEEPSEEK_API_KEY（见 docs/ai-usage.md）
npm install
npm run fetch:news # 抓取最新 raw → data/raw/news_raw.json（需 Python3 + 外网）
npm run pipeline   # 默认先 fetch，再调 DeepSeek，生成 output/
npm run dev        # 启动 API
```

前端（仓库根目录）：`npm run dev -w 02-spec-coding`（Vite 5174，proxy `/api` → 3920）。

## 文档

- [docs/architecture.md](docs/architecture.md)
- [docs/pipeline.md](docs/pipeline.md)
- [docs/ai-usage.md](docs/ai-usage.md)
- [docs/data-source.md](docs/data-source.md)

## 测试

```bash
npm test   # Vitest；单测 mock chatCompletion，不消耗 DeepSeek
```
