# 项目宪法（Constitution）

> 面试演示用_defaults：所有场景的 spec 均不得违反本节；若题目明确要求偏离，在对应场景的 `design.md`「Architecture」中写明**例外原因与期限**。

## 技术栈（锁定）

- 构建：Vite
- 框架：React 19 + TypeScript
- 状态：组件内 `useState` / `useReducer`；跨模块再用 lifted state 或后续约定的全局方案（面试扩展位）

## 禁止项

- 不引入第二套组件库（除非题目明示）。
- 不把密钥、Cookie、内网 URL 写入仓库。
- 不在 `requirements.md` 写实现细节（违反 WHAT 层边界）。

## 质量门禁（与 Harness 对照）

- Spec 仓库本身以 **评审与同步** 为主；自动化测试门禁见 `03-harness-engineering` 对照项目。
- 合并前自检：`requirements` ↔ `design` ↔ `tasks` ↔ `src` 一致。

## 原理（为何需要宪法）

约束前置可避免每个场景的 spec 重复声明同一批栈边界；Agent 在未覆盖场景下也可依据「意图」推导，而非臆造技术选型（规则建议与动机说明成对写）。
