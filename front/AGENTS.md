# AGENTS — 前端（Spec Coding）导航

> **全仓地图**（后端、数据流、按任务找文件）：先读仓库根 [`AGENTS.md`](../AGENTS.md)。  
> **短导航、按需深入**：再读本文件与 `@spec/` 下具体场景；不把整份 spec 塞进一轮对话。  
> **Git**：未经维护者明确确认，**不要**执行 `git commit`（可先汇总变更并给出建议的提交说明）。

## 你在哪

- **技术栈**：Vite + React + TypeScript（见 `package.json`）
- **应用入口**：`src/main.tsx` → `src/App.tsx`（默认只挂空壳 `<LabShell />`，无 `children`；接题后再挂场景组件）
- **场景实现**：`src/features/scenarios/<场景 id>/`
- **可复用无业务代码**：`src/shared/`
- **壳组件**：[`src/shared/LabShell/`](src/shared/LabShell/)（页面顶栏与场景挂载区）；样式随组件 import 一并打入
- **组件/逻辑测试（Vitest）**：[`tests/`](./tests/) 与 `src/` 目录镜像；配置见 [`vite.config.ts`](./vite.config.ts)；纳入 monorepo 根 **`npm run verify`**（含 `typecheck:app`（[`tsconfig.app.json`](./tsconfig.app.json)）与 `typecheck:test`（[`tsconfig.test.json`](./tsconfig.test.json)））。
- **浏览器 E2E（Playwright）**：本包 `devDependencies` 含 `@playwright/test`；[`tests/e2e/`](./tests/e2e/) 与 `src/` 目录镜像（首版 [`tests/e2e/app.spec.ts`](./tests/e2e/app.spec.ts)）；配置见 [`playwright.config.ts`](./playwright.config.ts)；**不在** `verify` 内。
- **Agent 写测/改测后必跑**（在 monorepo 根）：改了 `tests/`（不含 `tests/e2e/`）或影响 UI/挂载的 `src/` → 先 **`npm run verify`**；改了 `tests/e2e/` 或需真实浏览器验证的场景 UI → 再 **`npm run test:e2e`**（或 `npm run test:e2e -w front`）；首次环境 **`npm run test:e2e:install`**。
- **模块边界**：场景耦合代码放在 `src/features/scenarios/<场景 id>/`；`src/shared` 仅放无业务场景名的复用逻辑，**不得**从 `shared` import 某一具体场景子路径。

## 规范工作区

| 路径                        | 用途                                                      |
| --------------------------- | --------------------------------------------------------- |
| `spec/README.md`            | 五步流程、目录表、层间隔离规则                            |
| `spec/constitution.md`      | 项目级边界（技术栈、场景实现结构、注释、禁止项）；所有场景不得违反 |
| `spec/scenarios/_template/` | 新场景：整夹复制为 `spec/scenarios/<id>/`                 |
| `spec/scenarios/<id>/`      | 单场景步序与文件：见 `spec/README.md` 中的「步 ↔ 文件」表 |
| `spec/archive/README.md`    | 可选：合并后快照归档                                      |
| `.cursor/rules/spec-coding.mdc` | 作用于 `src/**/*.{ts,tsx}`：Spec 轻量提醒；**完整可兼容条目**见仓库根 [`AGENT-CODING-CHECKLIST.md`](../AGENT-CODING-CHECKLIST.md) |

**路径对照（无包根 `scenarios/` 目录）**：规范与 AC 在 **`spec/scenarios/<场景 id>/`**；实现与可选题目摘要在 **`src/features/scenarios/<场景 id>/`**（建议同目录 `README.md`，与 `spec` 中 WHAT 互补、**不替代** `04-specs` 的 AC）；Vitest 在 **`tests/`**（不含 `tests/e2e/`）、Playwright E2E 在 **`tests/e2e/`**，均与 `src/` 镜像；新规范场景复制 **`spec/scenarios/_template/`** → `spec/scenarios/<你的场景 id>/`。

## 编码清单（全仓）

实现或审阅代码前阅读仓库根 **[`AGENT-CODING-CHECKLIST.md`](../AGENT-CODING-CHECKLIST.md)**（与本文件、`spec/constitution.md` 配合）。

## 接到新场景题时

1. 读 `spec/constitution.md` 与本文件。
2. 复制 `spec/scenarios/_template/` → `spec/scenarios/<场景 id>/`。
3. 按 `spec/README.md` 五步填写：**人工确认后再进入下一步**；`05-tasks.md` 每条须引用 `04-specs/` 中的 **AC**。
4. 在 `src/features/scenarios/<场景 id>/` 实现（建议同目录维护 **`README.md`**：题目摘要与验收口径，可与 spec 中 WHAT 互补、**不替代** `04-specs` 的 AC）；目录拆分、视图内聚、业务注释与测试布局见 **`spec/constitution.md`「场景实现结构（锁定）」**。
5. 在 `src/App.tsx` 将新场景**并列**挂载到 `<LabShell>` 的 `children`（与已有场景并存，例如用 `app-scenarios` 容器包裹多个场景根）。**除非维护者明确要求替换入口，否则不得删除或替换已有场景的挂载。**

## Daily AI Insight：展示 vs 数据处理

- **后端**（`backend/pipeline` + `GET /api/*`）：id→标题/原文链接、`relatedNews`/`evidenceNews`、话题/情感/图表 **中文标签**；`GET /api/structured` 返回 enrich 后的 `title`、`sourceUrl`（可选）、`topics`（中文）、`sentiment`（中文）、`sentimentKey`（仅样式）。
- **前端**（`src/features/scenarios/daily-ai-insight/`）：**只绑定 API 字段**，不做枚举映射、不解析新闻 id；`id` 仅作 React `key`，UI 不展示。
- **渐进轮询（方案 A）**：`runProgressiveDashboard` 并行四路——`GET /api/run/status` + 独立轮询 `structured` / `charts` / `report`（404 继续、200 回调）；`running` 时即可展示三列布局，各区块就绪后替换 `SectionPlaceholder`。`runStatusDisplay.ts` 将 `progress.phase` 映射为 **第 n 步 / 共 2 步**（`extract`→1，`analyze`→2）。结构化列表用 `@tanstack/react-virtual` 固定视口虚拟滚动。
- 契约细节见 [`spec/scenarios/daily-ai-insight/03-design.md`](spec/scenarios/daily-ai-insight/03-design.md)。

## 反馈环

- **默认门禁**：在仓库根执行 **`npm run verify`**（含本包 `lint` + typecheck + Vitest + `build`，以及 `backend` 测试）。
- **涉及测试或 E2E 时**：`verify` 通过后，**必须**执行 **`npm run test:e2e`**；仅改与 DOM/路由无关的注释等可说明跳过理由。
- **新场景题**：在 `tests/features/scenarios/<场景 id>/` 与 `tests/e2e/features/scenarios/<场景 id>/` 按 `src/` 镜像补充用例（布局见 **`spec/constitution.md`「场景实现结构（锁定）」**）。

## 不要做的事

- 不在 `02-proposal.md` / `02-requirements.md` 写技术栈与实现细节（见层间隔离）。
- 不在 `04-specs/` 写实现方式；实现写在 `03-design.md` 与代码。
- 不把密钥、内网地址写入仓库。
- 不把场景实现堆在 `App.tsx` 根里；保持 `src/features/scenarios/<场景 id>/` 分层。
