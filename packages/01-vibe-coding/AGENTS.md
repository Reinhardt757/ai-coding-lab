# AGENTS — 导航（本仓库约定入口）

> **短导航、按需深入**：新会话先读本文件，再按任务 @ 或打开对应路径；不把全文塞进一轮对话。  
> **Git**：未经维护者明确确认，**不要**执行 `git commit`（可先汇总变更并给出建议的提交说明）。

## 你在哪

- **技术栈**：Vite + React + TypeScript（见 `package.json`）
- **应用入口**：`src/main.tsx` → `src/App.tsx`（默认只挂空壳 `<LabShell />`，无 `children`；接题后再挂场景组件）
- **场景实现**：`src/features/scenarios/<场景名>/`（业务 UI 与逻辑）
- **可复用无业务代码**：`src/shared/`
- **壳组件**：workspace 包 **`@ai-coding-lab/ui-components`**（源码在仓库根 [`ui-components/`](../../ui-components/)）；样式 `import '@ai-coding-lab/ui-components/styles.css'`
- **组件/逻辑测试（Vitest）**：[`tests/`](./tests/) 与 `src/` 目录镜像；配置见 [`vite.config.ts`](./vite.config.ts)；纳入 monorepo 根 **`npm run verify`**（含 `typecheck:app`（[`tsconfig.app.json`](./tsconfig.app.json)）与 `typecheck:test`（[`tsconfig.test.json`](./tsconfig.test.json)））。
- **浏览器 E2E（Playwright）**：本包 `devDependencies` 含 `@playwright/test`；[`tests/e2e/`](./tests/e2e/) 与 `src/` 目录镜像（首版 [`tests/e2e/app.spec.ts`](./tests/e2e/app.spec.ts)）；配置见 [`playwright.config.ts`](./playwright.config.ts)；**不在** `verify` 内。
- **Agent 写测/改测后必跑**（在 monorepo 根 `ai-coding-lab/`）：改了 `tests/`（不含 `tests/e2e/`）或影响 UI/挂载的 `src/` → 先 **`npm run verify`**；改了 `tests/e2e/` 或需真实浏览器验证的场景 UI → 再 **`npm run test:e2e -w 01-vibe-coding`**（或根目录 **`npm run test:e2e`** 跑两包）；首次环境 **`npm run test:e2e:install -w 01-vibe-coding`** 或在本包目录 **`npm run test:e2e:install`**。
- **模块边界**：场景耦合代码放在 `src/features/scenarios/<场景名>/`；`src/shared` 仅放无业务场景名的复用逻辑，**不得**从 `shared` import 某一具体场景子路径。

## 文档与协作约定

| 路径 | 用途 |
|------|------|
| `README.md` | 项目目的、目录约定、命令 |
| [`docs/scenario-implementation.md`](./docs/scenario-implementation.md) | 场景目录拆分、视图内聚、业务注释与测试布局（实现阶段细则） |
| [`docs/prompt/`](./docs/prompt/) | 七模块 Prompt 模板；复杂题在同目录下拆为多份 `NN-<模块名>-Prompt.md` |
| `src/features/scenarios/<题>/README.md` | 该场景题目描述、验收口径；（可选）同目录 `fixtures/` |
| `.cursor/rules/vibe-coding.mdc` | 作用于 `src/**/*.{ts,tsx}`：Vibe 即兴约束；**完整可兼容条目**见仓库根 [`AGENT-CODING-CHECKLIST.md`](../../AGENT-CODING-CHECKLIST.md) |

## 编码清单（全仓）

实现或审阅代码前阅读仓库根 **[`AGENT-CODING-CHECKLIST.md`](../../AGENT-CODING-CHECKLIST.md)**（与本文件配合）。

## 接到新场景题时

1. 读或编写 `src/features/scenarios/<题>/README.md`（题目、验收口径；复杂题在同文件补充目录树与依赖关系）。
2. 在 `src/features/scenarios/<题>/` 实现代码；目录拆分、视图内聚、业务注释见 **[`docs/scenario-implementation.md`](./docs/scenario-implementation.md)**。
3. 在 `src/App.tsx` 将新场景**并列**挂到 `<LabShell>` 的 `children`（与已有场景组件并存，例如用片段或 `app-scenarios` 容器包裹多个根节点）。**除非维护者明确要求替换入口，否则不得删除或替换已有场景的挂载。**
4. 用 [`docs/prompt/TEMPLATE-seven-modules.md`](./docs/prompt/TEMPLATE-seven-modules.md) 填一版 **Key Code Paths**（本仓库须先读的文件列表），再让 AI 改代码。
5. 复杂题可在 [`docs/prompt/`](./docs/prompt/) 下新增多份 `NN-<模块名>-Prompt.md`（见该目录 README）。

## 不要做的事

- 不引入新的重型 UI 库（除非题目明确要求）。
- 不把密钥、内网地址写入仓库。
- 不把场景逻辑堆在 `App.tsx` 根里；保持 `src/features/scenarios/<name>/` 分层。

## 反馈环

- **默认门禁**：在 **monorepo 根目录**（`ai-coding-lab/`）执行 **`npm run verify`**（`lint` + `typecheck:app` + `typecheck:test` + Vitest + `build`；根脚本依次覆盖 `01-vibe-coding` 与 `02-spec-coding`）。
- **涉及测试或 E2E 时**：`verify` 通过后，**必须**对本包执行 **`npm run test:e2e -w 01-vibe-coding`**（或根目录 **`npm run test:e2e`**）；仅改与 DOM/路由无关的注释等可说明跳过理由。
- **新场景题**：在 `tests/features/scenarios/<题>/` 与 `tests/e2e/features/scenarios/<题>/` 按 `src/` 镜像补充用例（布局见 [`docs/scenario-implementation.md`](./docs/scenario-implementation.md)）。
