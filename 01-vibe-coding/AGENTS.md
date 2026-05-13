# AGENTS — 导航（本仓库约定入口）

> **短导航、按需深入**：新会话先读本文件，再按任务 @ 或打开对应路径；不把全文塞进一轮对话。

## 你在哪

- **技术栈**：Vite + React + TypeScript（见 `package.json`）
- **应用入口**：`src/main.tsx` → `src/App.tsx`
- **场景实现**：`src/features/scenarios/<场景名>/`（业务 UI 与逻辑）
- **可复用无业务代码**：`src/shared/`
- **壳组件**：`src/features/scenarios/InterviewShell.tsx`

## 文档与协作约定（Vibe）

| 路径 | 用途 |
|------|------|
| `README.md` | 项目目的、目录约定、命令 |
| `prompts/TEMPLATE-seven-modules.md` | 单次编码任务的 Prompt 装配模板 |
| `IDEAS.md` | 对话中的假设 / 结论速记，避免关窗即丢 |
| `sub-prompt/` | 复杂题拆成多份独立 Prompt |
| `scenarios/` | 题目描述、验收口径；（可选）fixtures |
| `.cursor/rules/interview-vibe.mdc` | 作用于 `src/**/*.{ts,tsx}` 的轻量约定 |

## 接到新场景题时

1. 读 `scenarios/<题>/README.md`（或先写题目说明再实现）。
2. 在 `src/features/scenarios/<题>/` 新增模块；在 `src/App.tsx` 把入口挂到 `<InterviewShell>` 的 `children`。
3. 用 `prompts/TEMPLATE-seven-modules.md` 填一版 **Key Code Paths**（本仓库须先读的文件列表），再让 AI 改代码。
4. 重要结论写入 `IDEAS.md`；大块拆解写入 `sub-prompt/`。

## 不要做的事

- 不引入新的重型 UI 库（除非题目明确要求）。
- 不把密钥、内网地址写入仓库。
- 不把场景逻辑堆在 `App.tsx` 根里；保持 `src/features/scenarios/<name>/` 分层。

## 对照仓库（上级）

- 总览：`../README.md`
- Spec / Harness 范式：`../02-spec-coding/`、`../03-harness-engineering/`
