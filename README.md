# ai-coding-lab — 两种 AI 编码范式对照仓库

本目录包含 **同一技术栈**（Vite + React + TypeScript）下的两套 **专用初始化工程**，分别对应 **Vibe Coding** 与 **Spec Coding（SDD）**。两者均提供 **`npm run verify`**（lint + 测试 TS 工程 + test + build），用于演示 **Harness 中的反馈环**（不再单独维护第三个子项目）。

## Git 约定（给维护者与 Agent）

- **`git commit` 前须由你本人确认**：助手/Agent 默认**不**代你提交；完成改动后应展示 `git status`、diff 要点与**建议的 commit 说明**，待你明确同意后再执行 `git commit`。
- 若你未回复「可以提交」类确认，则**只保留工作区与暂存区变更**，不写入新 commit。

| 目录                                                  | 范式                                     | 用途                                                                          |
| ----------------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------- |
| [packages/01-vibe-coding](./packages/01-vibe-coding/) | Vibe Coding                              | `AGENTS.md`、七模块 Prompt、`# TODO(agent)`；即兴迭代                         |
| [packages/02-spec-coding](./packages/02-spec-coding/) | Spec Coding（SDD）                       | `AGENTS.md`、`spec/` 步序文件（`01`～`05`）、`04-specs`（AC）、`constitution` |
| [daily-ai-insight](./daily-ai-insight/)               | Daily AI Insight（笔试场景后端）         | 流水线 + REST **3920**；前端场景在 `02-spec-coding` |
| [ui-components](./ui-components/)                     | 共享 workspace 包（与 `packages/` 平级） | `LabShell` 等；每组件独立目录，见 [ui-components/README](./ui-components/README.md) |

本仓库为 **npm workspaces** monorepo：根目录 [`package.json`](./package.json) 声明 `packages/*` 与 **`ui-components`**，**单一** [`package-lock.json`](./package-lock.json)。

## 统一扩展约定（对接后续场景题）

两个子项目采用相同源码分层，便于同一道场景题分别接入两种 workflow：

```
src/
  features/
    scenarios/          # 场景题 UI 与业务逻辑（按题目再分子目录）
  shared/               # 纯函数、类型、轻量工具（无业务）
tests/                  # Vitest（如 tests/App.test.tsx）；E2E 在 tests/e2e/；Playwright 产物在 tests/test-results/（已 gitignore）
```

**模块边界**：场景实现只在 `src/features/scenarios/`；每道场景的题目说明与验收口径写在 **`src/features/scenarios/<场景 id>/README.md`**（与同目录源码内聚）。`src/shared` 不依赖具体场景目录。测试代码只放在各子包的 `tests/`，不混在 `src/`。

**默认运行态**：两个子项目的 `App.tsx` 仅渲染 `<LabShell … />`、不传 `children`，主区为占位文案；接新场景题后再把场景根组件作为 `LabShell` 的 `children` 挂入（与各自 `AGENTS.md` 一致）。

## 协作者 / Agent 编码清单

跨两子包与 `ui-components` 的**可兼容**编码约定（与 constitution 对齐、可逐项自检）见仓库根 **[`AGENT-CODING-CHECKLIST.md`](./AGENT-CODING-CHECKLIST.md)**。`packages/01-vibe-coding` 与 `packages/02-spec-coding` 各自另有 **`.cursor/rules/*.mdc`**（作用于该包 `src/`）；monorepo 根另有 [`.cursor/rules/ai-coding-lab-checklist.mdc`](./.cursor/rules/ai-coding-lab-checklist.mdc) 覆盖子包与壳包 `src/`，与清单配合使用。

## 命令

在 **`ai-coding-lab` 仓库根目录**：

1. `npm install`（安装全部 workspace，含共享壳包）
2. 开发：在根执行 `npm run dev -w 01-vibe-coding` / `npm run dev -w 02-spec-coding`，或 `cd packages/<子项目>` 后 `npm run dev`
3. **`git commit` 前会自动执行 `npm run verify`**（Husky `pre-commit`；在任意子目录提交也会从仓库根跑完整门禁，与手动在根目录执行等价）。紧急跳过：`git commit --no-verify`
4. **E2E（Playwright，可选）**：依赖声明在各子包 `devDependencies`；首次 `npm run test:e2e:install`（或 `npm run test:e2e:install -w 01-vibe-coding` 只装当前包）；改测或改 UI 后 `npm run test:e2e`（或 `-w 01-vibe-coding` / `-w 02-spec-coding`）。**不**纳入 `verify`。

## 本地验证（结构调整后建议跑一遍）

| 步骤          | 命令                                        | 期望                                                     |
| ------------- | ------------------------------------------- | -------------------------------------------------------- |
| 安装依赖      | `npm install`                               | 成功                                                     |
| 门禁          | `npm run verify`                            | 两子包 `lint` + `typecheck:test` + `test` + `build` 全过 |
| E2E           | `npm run test:e2e:install` 后 `npm run test:e2e` | 两子包 Playwright 壳层冒烟全过（Chromium）              |
| 根目录启动 01 | `npm run dev -w 01-vibe-coding`             | Vite 就绪，页面为 Vibe 壳                                |
| 根目录启动 02 | `npm run dev -w 02-spec-coding`             | 同上，Spec 壳；挂载 Daily AI Insight 场景                  |
| Daily 后端    | `cd daily-ai-insight && npm run dev`        | API `http://localhost:3920`；须与 02 前端同时开          |
| Daily 流水线  | `npm run pipeline:daily`（根目录）          | 须配置 `DEEPSEEK_API_KEY`，见 `daily-ai-insight/README.md` |
| 子包目录启动  | `cd packages/01-vibe-coding && npm run dev` | 与根目录 `-w 01-vibe-coding` 等价，无模块解析错误        |
