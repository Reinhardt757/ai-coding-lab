# AGENTS — 导航（仓库事实入口）

> **短导航、按需深入**：本文件只指路，细节见链接到的目录与文件。

## 你在哪

- **前端应用**：`src/`（Vite + React + TS）
- **场景挂载**：`src/features/scenarios/<场景 id>/`
- **可执行约束**：`harness/constraints.md` + `eslint.config.js` + `npm run test`
- **条目化说明（上下文层）**：`docs/knowledge/` — 一条一事，便于按需查阅
- **CI 反馈环**：`.github/workflows/ci.yml` → `npm run verify`

## 接到新场景题时

1. 读 `harness/constraints.md` 与本文件（边界）。
2. 在 `docs/knowledge/` 增补与题目相关的**说明条目**（含动机，不只列规则）。
3. 在 `src/features/scenarios/` 实现；为关键行为补测试（`*.test.tsx`）。
4. 跑 `npm run verify`；失败则优先读 linter / 测试报错（视为约束反馈）。

## 不要做的事

- 不要把密钥、内网地址写入仓库。
- 不要跳过测试或弱化 ESLint 来「先跑起来」——Harness 演示的就是反馈环。

## 延伸阅读（仓库外）

- 上级说明：`../README.md`
- 对照范式：`../01-vibe-coding/`、`../02-spec-coding/`
