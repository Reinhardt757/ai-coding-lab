# Spec Coding 工作区

> **新会话**：先读仓库根目录 `AGENTS.md`，再读本节。

采用 **WHAT → HOW → DO** 分层与 **五步流程**，每步人工确认后再进入下一步。  
在 Kiro 式 `requirements` / `design` / `tasks` 之上，增加与 **OpenSpec 式走查**对齐的可选层：**proposal**、**explore**、**specs（WHEN/THEN + AC）**、**tasks 引用 AC**；归档见 `spec/archive/README.md`。

## 五步流程（禁止跳步）

1. **EXPLORE** — 落盘 `explore.md`：是否要 Spec、现状与聚焦结论。
2. **SPECIFY** — 完成 `proposal.md`（Why / 范围，无实现细节）+ `requirements.md`（用户故事 + GWT，无技术栈）。
3. **DESIGN** — 完成 `design.md`（含 **Key decisions** 决策表）。
4. **TASK** — 编写 `specs/*.md` 行为契约（AC 编号），再拆解 `tasks.md`（**每条引用 AC**）。
5. **IMPLEMENT** — 按任务实现，review 后同步更新文档；可选将本场景 spec 快照到 `spec/archive/…`。

## 目录（每个场景 `spec/scenarios/<id>/`）

| 路径 | 含义 |
|------|------|
| `explore.md` | 第 1 步：探索结论（可选但推荐） |
| `proposal.md` | 动机、改什么、影响、Non-Goals（**无实现细节**） |
| `requirements.md` | 用户故事 + GWT；不写技术选型 |
| `design.md` | HOW：架构、数据模型、API、**Key decisions**、边界 |
| `specs/` | 行为契约：WHEN/THEN + **AC-x.y**（不写实现方式） |
| `tasks.md` | 原子任务，**每条带需求引用：AC-x.y** |

项目级不变：`spec/constitution.md`。

复制新场景时：将 `scenarios/_template/` **整目录**拷贝为 `scenarios/<场景编号-名称>/` 再填写。

## 层间隔离

- `proposal.md` / `requirements.md` **不出现**具体框架与库选型。
- `specs/` **不出现**实现方式；实现写在代码与 `design.md`。
- `design.md` 不写未在 proposal/requirements 中约定的「新需求」。
- `tasks.md` 不与 `design.md` / `specs/` 冲突；接口或行为变更先改 design 或 specs，再改 tasks。

## 与纯 Kiro / 纯 OpenSpec 的关系

- **Kiro 部分**：`requirements` + `design` + `tasks` 命名与角色保留，便于对照教材与面试考点。
- **OpenSpec 增强**：`proposal` ≈ 变更动机与范围；`specs/` ≈ 可测试契约；`tasks` 显式链接 **AC**；`archive/` 可选保存决策快照（不必安装 `openspec` CLI）。
