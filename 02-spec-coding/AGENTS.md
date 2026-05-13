# AGENTS — 导航（本仓库约定入口）

> **短导航、按需深入**：新会话先读本文件，再 `@spec/` 下具体场景文件；不把整份 spec 塞进一轮对话。

## 你在哪

- **技术栈**：Vite + React + TypeScript（见 `package.json`）
- **应用入口**：`src/main.tsx` → `src/App.tsx`
- **场景实现**：`src/features/scenarios/<场景 id>/`
- **可复用无业务代码**：`src/shared/`
- **壳组件**：`src/features/scenarios/InterviewShell.tsx`

## 规范工作区（SDD + OpenSpec 式增强）

| 路径 | 用途 |
|------|------|
| `spec/README.md` | 五步流程、目录表、层间隔离规则 |
| `spec/constitution.md` | 项目级边界；所有场景 spec 不得违反 |
| `spec/scenarios/_template/` | 新场景：整夹复制为 `spec/scenarios/<id>/` |
| `spec/scenarios/<id>/` | 单场景：`explore` → `proposal` → `requirements` → `design` → `specs/`（AC）→ `tasks` |
| `spec/archive/README.md` | 可选：合并后快照归档 |
| `scenarios/README.md` | 规范层与 `src/` 对照说明 |

## 接到新场景题时

1. 读 `spec/constitution.md` 与本文件。
2. 复制 `spec/scenarios/_template/` → `spec/scenarios/<场景 id>/`。
3. 按 `spec/README.md` 五步填写：**人工确认后再进入下一步**；`tasks.md` 每条须引用 `specs/` 中的 **AC**。
4. 在 `src/features/scenarios/<场景 id>/` 实现；在 `src/App.tsx` 挂载到 `<InterviewShell>` 的 `children`。

## 不要做的事

- 不在 `proposal.md` / `requirements.md` 写技术栈与实现细节（见层间隔离）。
- 不在 `specs/` 写实现方式；实现写在 `design.md` 与代码。
- 不把密钥、内网地址写入仓库。

## 对照仓库（上级）

- 总览：`../README.md`
- Vibe / Harness：`../01-vibe-coding/`、`../03-harness-engineering/`
