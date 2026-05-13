# 01 — Vibe Coding（面试初始化）

对应 **即兴对话驱动**：上下文主要在会话里，强调快速试错与 Prompt 装配。

**新对话入口**：先 `@AGENTS.md`（或打开阅读），再按需深入下方路径。

## 本仓库约定的用法

| 路径 | 说明 |
|------|------|
| `AGENTS.md` | 全仓库约定导航（新 Agent / 新会话优先读） |
| `prompts/TEMPLATE-seven-modules.md` | 结构化编码 Prompt（Role / Task / Background / … / Attention）模板 |
| `IDEAS.md` | 随手记录假设与下一步，避免「聊完即丢」 |
| `scenarios/` | 场景题：**题目描述与验收口径**放这里；实现代码放 `src/features/scenarios/` |
| `.cursor/rules/interview-vibe.mdc` | 面试演示用的轻量 Cursor 规则（可选覆盖） |

## 源码挂载点

- `src/features/scenarios/`：按题目建子目录（例：`src/features/scenarios/payment-flow/`）
- `src/App.tsx`：把题目入口组件挂到 `<InterviewShell>` 的 children

## 命令

```bash
npm run dev
npm run build
npm run lint
```

## 与 Spec / Harness 对照

- **不写**固定三层规范目录；需要时用 `prompts/` 单次装配上下文。
- 适合演示「七模块 Prompt + Key Code Paths + Attention 自检」。
