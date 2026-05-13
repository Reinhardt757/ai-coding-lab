# Interview Show — 三种 AI 编码范式对照仓库

本目录包含 **同一技术栈**（Vite + React + TypeScript）下的三套 **面试专用初始化工程**，分别对应三种常见的 AI 辅助编码工作方式：

| 目录                                                | 范式                | 用途（面试演示）                                                   |
| --------------------------------------------------- | ------------------- | ------------------------------------------------------------------ |
| [01-vibe-coding](./01-vibe-coding/)                 | Vibe Coding         | `AGENTS.md` 导航、七模块 Prompt、`# TODO(agent)` 快速迭代            |
| [02-spec-coding](./02-spec-coding/)                 | Spec Coding（SDD）  | `AGENTS.md` 导航、`spec/` 五步、**specs（AC）**、`tasks` 引用 AC、`constitution` |
| [03-harness-engineering](./03-harness-engineering/) | Harness Engineering | `AGENTS.md` 导航、可执行约束（Lint/Test/CI）、补充文档与反馈环     |

## 统一扩展约定（对接后续场景题）

三个子项目采用相同源码分层，便于你把同一道场景题分别「接入」三种 workflow：

```
src/
  features/
    scenarios/          # 场景题 UI 与业务逻辑（按题目再分子目录）
  shared/               # 纯函数、类型、轻量工具（无业务）
```

根目录下各项目另有：

- `scenarios/`：题目说明、验收口径、（可选）fixtures；与 `src/features/scenarios` 代码对照。

进入任一子目录：`npm install` → `npm run dev`。Harness 项目额外：`npm run verify`（lint + test + build）。
