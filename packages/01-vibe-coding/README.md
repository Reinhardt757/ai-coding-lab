# 01 — Vibe Coding（初始化）

对应 **即兴对话驱动**：上下文主要在会话里，强调快速试错与 Prompt 装配。

**新对话入口**：先 `@AGENTS.md`（或打开阅读），再按需深入下方路径。

## 本仓库约定的用法

| 路径                                | 说明                                                                       |
| ----------------------------------- | -------------------------------------------------------------------------- |
| `AGENTS.md`                         | 全仓库约定导航（新 Agent / 新会话优先读）                                  |
| [`docs/`](./docs/)                  | 实现细则与 Prompt（见 [`docs/README.md`](./docs/README.md)）                 |
| [`docs/prompt/`](./docs/prompt/) | 七模块 Prompt 模板；复杂题在同目录拆为多份 `NN-<模块名>-Prompt.md`      |
| `src/features/scenarios/<题>/README.md` | 该场景**题目描述与验收口径**（Given-When-Then）；实现与同目录源码并列；（可选）`fixtures/` |
| `tests/`                            | Vitest 测试，与 `src/` 目录镜像（如 `tests/App.test.tsx`）                 |
| `tests/e2e/`                        | Playwright E2E，与 `src/` 目录镜像（如 `tests/e2e/app.spec.ts`）           |
| `.cursor/rules/vibe-coding.mdc`  | 轻量 Cursor 规则（可选覆盖）                                               |

## 源码挂载点

- `src/features/scenarios/`：按题目建子目录（例：`src/features/scenarios/payment-flow/`），并在该目录下放 **`README.md`**（题目与验收）。
- `src/App.tsx`：默认仅 `<LabShell paradigm="vibe" … />`；接题后把题目入口组件挂到 `<LabShell>` 的 `children`

## 命令

本目录为 **npm workspace** 子包；依赖请在 **monorepo 根**（本目录上两级 `../../`，即 `ai-coding-lab/`）执行 `npm install`。

```bash
# 到 monorepo 根（ai-coding-lab/）
cd ../..

npm install
npm run dev -w 01-vibe-coding
npm run verify
npm run test:e2e:install -w 01-vibe-coding   # 首次安装 Chromium（或见下方本包命令）
npm run test:e2e

# 在本包目录（packages/01-vibe-coding）也可：
npm run dev
npm run build
npm run lint
npm run test
npm run typecheck:test
npm run verify
npm run test:e2e:install   # 本包 devDependencies 含 Playwright
npm run test:e2e
```

## 与 Spec 对照

- **不写**固定三层规范目录；需要时用 [`docs/prompt/`](./docs/prompt/) 单次装配上下文。
- 适合演示「七模块 Prompt + Key Code Paths + Attention 自检」。
