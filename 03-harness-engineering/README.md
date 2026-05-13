# 03 — Harness Engineering（面试初始化）

对应 **环境驱动**：可执行约束 + 测试反馈 + 导航型上下文（AGENTS + 条目化文档）。

## 命令

```bash
npm install
npm run dev          # 本地开发
npm run verify       # lint + test + build（提交前）
npm run test:watch   # TDD 迭代
npm run coverage     # 覆盖率（可选）
```

## 关键路径

| 路径 | 说明 |
|------|------|
| `AGENTS.md` | Agent 入口导航（短、指向型） |
| `harness/constraints.md` | 人类可读约束；与 ESLint/测试互为补充 |
| `docs/knowledge/` | 小型说明条目（规则 + 动机） |
| `.github/workflows/ci.yml` | 反馈层：PR 上跑 `verify` |

## 与 Vibe / Spec 对照

| | Vibe | Spec | Harness（本项目） |
|--|------|------|-------------------|
| 核心artifact | Prompt / 会话 | 三层 spec | **约束 + 测试 + CI + AGENTS** |
