# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an **ai-coding-lab** demonstration project showcasing "Vibe Coding" (即兴对话驱动开发) — a rapid iteration development style where context lives primarily in conversation, emphasizing quick experimentation and prompt assembly.

Built with **Vite + React + TypeScript**.

## Development Commands

This package is part of the **ai-coding-lab** npm workspaces monorepo. From the **repository root** (`ai-coding-lab/`):

```bash
npm install

npm run dev -w 01-vibe-coding   # Vibe app
npm run verify                  # lint + typecheck + test + build for all packages
npm run test:e2e:install        # first-time Chromium for Playwright
npm run test:e2e                # Playwright E2E for both workspaces (not in verify)
```

From this package directory (`packages/01-vibe-coding/`):

```bash
npm run dev
npm run test                    # run all tests once
npm run test:watch              # watch mode
npx vitest run tests/path/to/specific.test.ts   # run a single test file
npm run typecheck:app           # typecheck src/ (tsconfig.app.json)
npm run typecheck:test          # typecheck tests/ (tsconfig.test.json)
npm run verify                  # lint + typecheck:app + typecheck:test + test + build
npm run test:e2e                # Playwright E2E (run after verify when changing tests/e2e/UI)
```

## Project Architecture

### Entry Points

- `src/main.tsx` → `src/App.tsx` → renders `LabShell` from **`@ai-coding-lab/ui-components`** (default no `children`; mount scenario components when adding exercises)

### Directory Conventions

| Path | Purpose |
|------|---------|
| `src/features/scenarios/<name>/` | Scenario implementations (UI and logic); each scenario dir should include **`README.md`** (problem + acceptance) |
| `src/shared/` | Reusable code without business logic |
| `../../ui-components/` | Shared shell (`LabShell`) and styles (npm workspace package at monorepo root) |
| `docs/prompt/TEMPLATE-seven-modules.md` | Prompt assembly template for coding tasks |
| `docs/prompt/` | Complex problems: add `NN-<module>-Prompt.md` files alongside the template |

### LabShell Component

The layout comes from workspace package **`@ai-coding-lab/ui-components`** (folder `ui-components/` at monorepo root, sibling to `packages/`). It supports two paradigms: `vibe` and `spec`.

New scenario components should be mounted as children of `LabShell` in `App.tsx`, alongside existing scenarios (do not replace unless explicitly requested).

## Adding a New Scenario

1. Create or update `src/features/scenarios/<scenario-id>/README.md` (problem description and acceptance criteria)
2. Implement in the same `src/features/scenarios/<scenario-id>/` directory
3. Mount component in `src/App.tsx` as child of `LabShell`
4. Fill out `docs/prompt/TEMPLATE-seven-modules.md` with Key Code Paths before coding
5. For complex problems, add multiple `NN-<module>-Prompt.md` files under `docs/prompt/` as needed

## Testing Setup

- **Unit/component (Vitest)**: jsdom; `@testing-library/react` + `@testing-library/jest-dom`; config in `vite.config.ts` (`test` section); setup [`tests/setupTests.ts`](tests/setupTests.ts). Tests in [`tests/`](tests/) mirror `src/` (e.g. `tests/App.test.tsx`). Covered by `npm run verify`.
- **E2E (Playwright)**: `@playwright/test` in this package's `devDependencies`; [`tests/e2e/`](tests/e2e/) mirrors `src/`; config [`playwright.config.ts`](playwright.config.ts). Run `npm run test:e2e` here or `npm run test:e2e -w 01-vibe-coding` from monorepo root **after** `verify` when changing `tests/e2e/` or UI. Not in `verify`. First time: `npm run test:e2e:install` in this package or `npm run test:e2e:install -w 01-vibe-coding` from root.

Imports in tests use relative paths such as `../src/...`. Typecheck tests with `npm run typecheck:test` (`tsconfig.test.json`).

## Scenario Internal Structure

Within `src/features/scenarios/<name>/`, organize by business capability:

| Convention | Description |
|---|---|
| Scenario entry (`<Name>Scenario.tsx`) | Wires cross-view state (full entity list, pipeline results, shared callbacks). Does **not** own single-view state (e.g. pagination). |
| `PascalCase/` subdirs | Per UI/domain block (e.g. `OrderList/`, `SearchBar/`); each owns its own `*.tsx` and `*.css`. |
| `lib/` | Generic utilities with **no** import of any PascalCase business directory. |
| Dependency direction | Domain dir → `lib/`; other UI dirs → domain dir; `src/shared` never imports a specific scenario path. |

For shared cross-view state beyond basic React hooks, prefer **zustand**.

## Coding Constraints

- This repo's stack (`Vite + React + TS + @ai-coding-lab/ui-components`) takes precedence over any global CLAUDE.md rules that reference Meituan-specific libraries (`@roo/roo`, `@yyfe/*`, `@mtfe/*`, etc.) — those do not apply here.
- No new heavy UI libraries. No `any` in TypeScript. Use literal unions / `as const` for finite states.
- Naming: PascalCase components/types, camelCase vars/functions, UPPER_SNAKE module constants, `handle` prefix for event handlers, `_` prefix for unused params.
- Only change files required by the current task — no opportunistic refactoring of unrelated code.
- Do not commit API keys or internal addresses.
- Run `npm run verify` before submitting (from **monorepo root** or this package directory).
