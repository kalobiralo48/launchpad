---
title: Adding a New Feature
description: End-to-end blueprint for scaffolding a new vertical feature slice that passes TypeScript, Drizzle, ESLint boundaries, and React Activity rules.
section: guides
order: 1
---

Follow this repeatable recipe whenever you (or an AI assistant) add a new capability such as Billing, Projects, or Teams.

## Step 1: Design the Domain & Schema

1. Add any new canonical domain terms to `GLOSSARY.md` (and avoid overloaded synonyms).
2. Add Drizzle tables in `src/features/db/schemas/<feature>.ts`, export them from `src/features/db/index.ts`, and run:

```bash title="Terminal"
pnpm run db:generate
pnpm run db:migrate
```

## Step 2: Scaffold `src/features/<feature>/`

Use strictly **kebab-case** filenames:

```text title="Feature Slice Layout"
src/features/<feature>/
├── components/
│   ├── <feature>-list.tsx
│   └── <feature>-form.tsx
├── config/
│   └── <feature>.ts           # Zod schemas & constants
├── services/
│   ├── <feature>-actions.ts   # "use server" mutations via createProtectedAction
│   └── <feature>-queries.ts   # Server-only Drizzle read queries
└── types/
    └── <feature>.ts           # Shared TypeScript interfaces
```

## Step 3: Follow Architectural Invariants

- **Server Actions**: Wrap every mutation with `createProtectedAction({ schema, handler })` and call `revalidatePath(...)` on every affected route.
- **Client Components**: Never copy `initialItems` into frozen `useState(initialItems)`. Use `useOptimistic(initialItems, reducer)` inside `startTransition` and call `router.refresh()` after mutations.
- **Boundaries**: Import only from `@/shared/*`, `@/features/db`, `@/features/auth`, and relative `./` or `../` files inside the same feature.

## Step 4: Mount Thin Routes in `src/app/`

Create `src/app/(protected)/dashboard/<feature>/page.tsx`:

```tsx title="src/app/(protected)/dashboard/projects/page.tsx"
import { redirect } from "next/navigation";
import type { JSX } from "react";

import { getSession } from "@/features/auth/services/session";

export const instant = false;

export default async function ProjectsPage(): Promise<JSX.Element> {
  const session = await getSession();
  if (!session?.user) {
    redirect("/");
  }

  return <main>{/* Render feature components */}</main>;
}
```

Add the link to `src/shared/config/sidebar.ts` and run the verification gate:

```bash title="Terminal"
pnpm exec tsc --noEmit && pnpm run lint && pnpm run build
```

