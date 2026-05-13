# Harness（驾驭层）

对应 Harness 四层模型中的 **上下文 / 约束 / 反馈** 在本仓库的落点。

| 层级 | 本仓库映射 |
|------|------------|
| 上下文层 | `AGENTS.md`（导航）、`docs/knowledge/`（小型说明） |
| 约束层 | `harness/constraints.md`、`eslint.config.js`、TypeScript 严格选项 |
| 反馈层 | `vitest`、`npm run verify`、GitHub Actions |

**模型层**（选用哪种 LLM）不在此仓库配置；面试时可口述「Agent = Model + Harness」。

## Traces（执行轨迹）

正式系统可把 traces 存在观测后端；面试演示可在 PR 描述或 `docs/knowledge/` 记录「输入 → 工具/命令 → 输出 → 失败原因」，对标 Harness 文中的 traces 概念。
