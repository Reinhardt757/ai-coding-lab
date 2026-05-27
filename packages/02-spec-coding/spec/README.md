# Spec Coding 工作区

> **新会话**：先读仓库根目录 `AGENTS.md`，再读本节。

采用 **WHAT → HOW → DO** 分层与 **五步流程**，每步人工确认后再进入下一步。  
场景目录内文件采用 **步序前缀**，在资源管理器中按名称排序即与流程一致：`01`～`03` 为单文件，`04` 为行为契约目录，`05` 为任务拆解；归档见 `spec/archive/README.md`。

## 五步流程（禁止跳步）

| 步  | 阶段          | 落盘文件 / 目录                         | 本步要做什么                                                              |
| --- | ------------- | --------------------------------------- | ------------------------------------------------------------------------- |
| 1   | **EXPLORE**   | `01-explore.md`                         | 是否要 Spec、现状与聚焦结论                                               |
| 2   | **SPECIFY**   | `02-proposal.md` + `02-requirements.md` | proposal：Why / 范围，无实现细节；requirements：用户故事 + GWT，无技术栈  |
| 3   | **DESIGN**    | `03-design.md`                          | HOW；含 **Key decisions** 决策表                                          |
| 4   | **TASK**      | `04-specs/*.md` → `05-tasks.md`         | 先写行为契约（WHEN/THEN + **AC**），再拆任务（**每条引用 AC**）           |
| 5   | **IMPLEMENT** | （代码在 `src/`；文档可选）             | 按 `05-tasks.md` 实现并 review；可选将本场景 spec 快照到 `spec/archive/…` |

列表版（与上表同序）：

1. **EXPLORE** — `01-explore.md`
2. **SPECIFY** — `02-proposal.md` + `02-requirements.md`
3. **DESIGN** — `03-design.md`
4. **TASK** — `04-specs/*.md`，再 `05-tasks.md`
5. **IMPLEMENT** — `src/features/scenarios/<id>/` + 同步改 spec；可选 `spec/archive/…`

## 目录（每个场景 `spec/scenarios/<id>/`）

| 步  | 路径                 | 含义                                              |
| --- | -------------------- | ------------------------------------------------- |
| 1   | `01-explore.md`      | 探索结论（可选但推荐）                            |
| 2   | `02-proposal.md`     | 动机、改什么、影响、Non-Goals（**无实现细节**）   |
| 2   | `02-requirements.md` | 用户故事 + GWT；不写技术选型                      |
| 3   | `03-design.md`       | HOW：架构、数据模型、API、**Key decisions**、边界 |
| 4   | `04-specs/`          | 行为契约：WHEN/THEN + **AC-x.y**（不写实现方式）  |
| 4   | `05-tasks.md`        | 原子任务，**每条带需求引用：AC-x.y**              |

项目级不变：`spec/constitution.md`。

复制新场景时：将 `spec/scenarios/_template/` **整目录**拷贝为 `spec/scenarios/<场景 id>/` 再填写。

## 层间隔离

- `02-proposal.md` / `02-requirements.md` **不出现**具体框架与库选型。
- `04-specs/` **不出现**实现方式；实现写在代码与 `03-design.md`。
- `03-design.md` 不写未在 `02-proposal.md` / `02-requirements.md` 中约定的「新需求」。
- `05-tasks.md` 不与 `03-design.md` / `04-specs/` 冲突；接口或行为变更先改 `03-design.md` 或 `04-specs/`，再改 `05-tasks.md`。

## 与纯 Kiro / 纯 OpenSpec 的关系

- **Kiro 部分**：`02-requirements` + `03-design` + `05-tasks` 角色保留，便于对照教材与考点。
- **OpenSpec 增强**：`02-proposal` ≈ 变更动机与范围；`04-specs/` ≈ 可测试契约；`05-tasks` 显式链接 **AC**；`archive/` 可选保存决策快照（不必安装 `openspec` CLI）。
