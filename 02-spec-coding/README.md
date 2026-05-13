# 02 — Spec Coding（面试初始化）

对应 **规范驱动开发（SDD）**：上下文固化在 `spec/`，按五步流程推进。

**新会话入口**：先 `@AGENTS.md`，再按需 `@spec/README.md` 或 `@spec/scenarios/<id>/...`。

## 快速开始

```bash
npm install
npm run dev
```

## 关键路径

| 路径 | 说明 |
|------|------|
| `AGENTS.md` | 全仓库约定导航（新 Agent / 新会话优先读） |
| `spec/constitution.md` | 项目级边界（栈、禁止项） |
| `spec/scenarios/<id>/` | 单道场景：explore → proposal → requirements → design → **specs（AC）** → tasks |
| `spec/scenarios/_template/` | 复制为新场景起点 |
| `src/features/scenarios/` | 实现代码 |

## 与 Vibe / Harness 对照

| | Vibe | Spec（本项目） | Harness |
|--|------|----------------|---------|
| 上下文载体 | 会话 + `prompts/` | `AGENTS.md` + `spec/**/*.md` | `AGENTS.md` + `docs/` + 机读约束 |
| 验收 | 即兴 | 文档验收标准 + 人工门禁 | **自动化** lint/test/CI |
