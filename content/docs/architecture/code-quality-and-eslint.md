---
title: Code Quality & ESLint Rules
description: Architectural boundaries, file naming conventions, function complexity limits, and TypeScript rules enforced automatically by eslint.config.mjs.
section: architecture
order: 2
---

`eslint.config.mjs` enforces strict production standards across every file in `src/`.

## Module Boundary Matrix (`eslint-plugin-boundaries`)

| Source Layer | Allowed Imports | Disallowed Imports |
| :--- | :--- | :--- |
| `src/app/**` | `app`, `feature`, `shared` | — |
| `src/features/<name>/**` | `shared`, same `<name>`, `db`, `auth` | Other sibling features (except `auth -> email` and `blog -> email`) |
| `src/shared/**` | `shared` only | Any `feature` or `app` module |

> [!WARNING]
> Importing a sibling feature directly (for example `profile` importing `blog`, or `shared` importing `auth`) fails ESLint with a `boundaries/dependencies` error. Extract shared utilities into `src/shared/lib/` or compose features in `src/app/`.

## Naming & Structure Rules

- **Kebab-Case Filenames**: Enforced by `eslint-plugin-check-file` across `src/` (e.g. `blog-editor-form.tsx`, `post-actions.ts`).
- **Import Ordering**: External packages first, blank line, `@/` alias imports, blank line, relative `./` or `../` imports (`import-x/order`).
- **Explicit Return Types**: All functions and React components declare explicit return types (`JSX.Element`, `Promise<void>`, etc.).
- **Zero `any` & No Unsafe Casts**: Strict `@typescript-eslint/no-explicit-any` and unsafe checks are enabled.
- **Function Size & Complexity**:
  - `max-lines-per-function`: `<= 120` lines
  - `complexity`: `<= 15` cyclomatic branches
  - `no-nested-ternary`: Forbidden; extract small helper functions instead.
- **Suppressed Rules**: If a legitimate override is ever needed (for example `security/detect-non-literal-fs-filename`), `eslint-comments/require-description` requires an inline `-- reason` comment.

## Verification Gate

```bash title="Terminal"
pnpm exec tsc --noEmit && pnpm run lint && pnpm run build
```

All three commands must exit with code `0` with zero TypeScript errors and zero ESLint errors or warnings.

