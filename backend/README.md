# Daily AI Insight Engine（后端）

分批 LLM 流水线 + REST API（默认 **3920**）。

## 快速开始

```bash
cd backend
# .env 配置 DEEPSEEK_API_KEY（见 ../docs/ai-usage.md）
npm install
npm run fetch:news   # → data/raw/news_raw.json
npm run pipeline     # → logs/<runId>/
npm run dev
```

仓库根：`npm run dev:backend`、`npm run pipeline:daily`。前端 **5174** 代理 `/api` → 3920。

## 进一步阅读

- Agent：[`AGENTS.md`](./AGENTS.md)
- 笔试说明：[`docs/README.md`](../docs/README.md)

## 测试

```bash
npm test
```
