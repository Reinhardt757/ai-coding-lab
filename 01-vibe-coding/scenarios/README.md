# Scenarios（场景题对接）

每道场景题建议新建一个目录，至少包含：

- `README.md`：题目描述、输入输出、边界与验收标准（Given-When-Then）
- （可选）`fixtures/`：静态 JSON、截图说明等

实现代码放在 **`src/features/scenarios/<scenario-id>/`**，在 `src/App.tsx` 中挂载。

## 示例目录名

- `scenarios/01-cart-checkout/` — 题目说明
- `src/features/scenarios/cart-checkout/` — 组件与逻辑

保持 **题目说明（仓库根 scenarios）** 与 **代码（src/features）** 同名或交叉引用，便于面试时快速定位。
