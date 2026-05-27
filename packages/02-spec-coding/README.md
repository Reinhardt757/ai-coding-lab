# 02 — Spec Coding（初始化）

对应 **规范驱动开发（SDD）**：上下文固化在 `spec/`，按五步流程推进。

**新会话入口**：先 `@AGENTS.md`，再按需 `@spec/README.md` 或 `@spec/scenarios/<id>/...`。

## 快速开始

依赖在 **monorepo 根**（`ai-coding-lab/`）安装一次即可：

```bash
cd ../..   # 到 ai-coding-lab 根目录
npm install
npm run dev -w 02-spec-coding
npm run verify
npm run test:e2e:install -w 02-spec-coding   # 首次安装 Chromium（或在本包目录 npm run test:e2e:install）
npm run test:e2e
```

或在根目录直接 `npm run dev -w 02-spec-coding` / `npm run verify` / `npm run test:e2e`。

## 关键路径

| 路径                        | 说明                                                                                                  |
| --------------------------- | ----------------------------------------------------------------------------------------------------- |
| `AGENTS.md`                 | 全仓库约定导航（新 Agent / 新会话优先读）                                                             |
| `spec/constitution.md`      | 项目级边界（栈、禁止项）                                                                              |
| `spec/scenarios/<id>/`      | 单道场景：`01-explore` → `02-proposal`+`02-requirements` → `03-design` → `04-specs`+`05-tasks` → 实现 |
| `spec/scenarios/_template/` | 复制为新场景起点                                                                                      |
| `src/App.tsx`               | 默认仅空壳 `LabShell`；实现后把场景根组件挂入 `children`                                        |
| `src/features/scenarios/`   | 实现代码；每场景目录内 **`README.md`** 写题目摘要与验收（与 `spec` WHAT 互补、不替代 AC） |
| `tests/`                    | Vitest 测试，与 `src/` 目录镜像（见 `vite.config.ts`）                                                |
| `tests/e2e/`                | Playwright E2E，与 `src/` 目录镜像（见 `playwright.config.ts`）                                       |

## 与 Vibe 对照

|            | Vibe（`01-vibe-coding`）                              | Spec（本项目）                                        |
| ---------- | ----------------------------------------------------- | ----------------------------------------------------- |
| 上下文载体 | 会话 + `docs/prompt/`（仅 01 包）                     | `AGENTS.md` + `spec/**/*.md`                          |
| 文档门禁   | 轻量；无固定三层 spec                                 | `spec/` 步序 + `04-specs`（AC）+ `constitution`       |
| 机器反馈   | 在 monorepo 根执行 **`npm run verify`**（与 01 相同） | 在 monorepo 根执行 **`npm run verify`**（与 01 相同） |
