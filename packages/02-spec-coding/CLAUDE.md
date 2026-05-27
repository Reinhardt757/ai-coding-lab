# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

All commands run from the **monorepo root** (`ai-coding-lab/`):

```bash
npm install                          # install all workspace dependencies once
npm run dev -w 02-spec-coding        # start dev server
npm run verify -w 02-spec-coding     # lint + typecheck:app + typecheck:test + test + build (verify gate)
npm run test:e2e:install             # first-time Chromium for Playwright
npm run test:e2e                     # Playwright E2E for both workspaces (not in verify)
```

Or from this package directory:

```bash
npm run dev          # Vite dev server
npm run test         # Vitest (run once)
npm run test:watch   # Vitest (watch mode)
npm run coverage     # coverage report
npm run typecheck:app   # tsc against tsconfig.app.json
npm run typecheck:test  # tsc against tsconfig.test.json
npm run lint         # ESLint
npm run verify       # full verify gate (lint + both typechecks + test + build)
npm run test:e2e     # Playwright E2E (run after verify when changing tests/e2e/UI)
```

## Architecture

**Stack**: Vite + React 19 + TypeScript. The only UI library is `@ai-coding-lab/ui-components` (workspace package from `ui-components/`). No second component library.

**Entry**: `src/main.tsx` → `src/App.tsx`. `App.tsx` mounts `<LabShell>` with scenario root components as `children`. New scenarios are appended alongside existing ones — never replace an existing mount.

**Source layout**:
- `src/features/scenarios/<scene-id>/` — all scene-specific implementation
- `src/shared/` — reusable code with no dependency on any specific scene
- `tests/` — mirrors `src/` structure; all test files go here, never in `src/`

**Scene implementation structure** (enforced by `spec/constitution.md`):
- Root `<Scene>Scenario.tsx` wires cross-view state (full entity list, pipeline results, shared write callbacks). Single-view state (pagination, page size) belongs in the domain directory's hook or view component.
- PascalCase subdirectories per UI/domain block (e.g. `OrderList/`, `CheckoutForm/`), each with its own `*.tsx` and `*.css`.
- `lib/` for scene-generic utilities only — must not import any PascalCase business directory.
- State: `useState`/`useReducer` for single-scene/local UI; **zustand** for cross-component shared state (declare in `package.json` and note store boundaries in `03-design.md`).

## Spec-Driven Workflow

Before writing any code for a new scenario, complete the five-step spec under `spec/scenarios/<id>/`. Each step requires human confirmation before proceeding to the next:

| Step | Files | Purpose |
|------|-------|---------|
| 1 EXPLORE | `01-explore.md` | Determine scope and current state |
| 2 SPECIFY | `02-proposal.md` + `02-requirements.md` | Why/scope (no implementation detail); user stories + GWT (no tech stack) |
| 3 DESIGN | `03-design.md` | HOW: architecture, data model, key decisions |
| 4 TASK | `04-specs/*.md` → `05-tasks.md` | Behavior contracts (WHEN/THEN + AC-x.y); tasks must reference AC |
| 5 IMPLEMENT | `src/features/scenarios/<id>/` | Code; optionally archive spec snapshot |

Copy `spec/scenarios/_template/` as the starting point for each new scenario.

**Layer isolation rules**:
- `02-requirements.md` and `04-specs/`: no implementation details or tech choices
- `03-design.md`: HOW only; no new requirements not already in step 2
- `05-tasks.md`: every task references an AC from `04-specs/`

## Coding Checklist (from `AGENT-CODING-CHECKLIST.md`)

Before implementing or reviewing code:

1. Scene code only in `src/features/scenarios/<id>/`; `App.tsx` does mounting only.
2. `src/shared` must not import any specific scene subpath.
3. Functional components only; no classes.
4. Naming: PascalCase for components/types, camelCase for variables/functions, UPPER_SNAKE for module constants, `handle` prefix for event handlers, `_` prefix for unused params.
5. Names must match domain/product terminology — avoid `data`, `item`, `temp`, `handler1`.
6. No `any`; use literal unions, `as const`, or enums for finite states.
7. Early returns for errors and edge cases; avoid deep nesting.
8. Only modify files required by the current task.
9. Scene styles use a stable parent block name or BEM prefix.
10. Comments only for non-obvious business rules or counter-intuitive branches — explain *why*.
11. Custom hooks: not bound to a single domain type; interact via params and callbacks; self-contained internal state.
12. Tests in `tests/` mirroring `src/`; never put `*.test.*` in `src/`.

## Key Constraints

- **No git commits** without explicit maintainer confirmation (summarize changes and propose a commit message instead).
- No second UI component library.
- No secrets, cookies, or internal URLs in the repo.
- `02-requirements.md` / `04-specs/`: WHAT only, never HOW.
- Never delete or replace an existing scenario's mount in `App.tsx`.

## Domain Code Comments

Exported pure functions in the scene domain directory (named by business semantics; do not use fixed names like `pipeline.ts` / `derive*.ts` / `select*.ts`) require at least one JSDoc line: business semantics, pipeline stage order, non-obvious boundaries (empty search, nullable sort fields). Business components and hooks require a JSDoc describing their role in the flow and any non-obvious interactions.
