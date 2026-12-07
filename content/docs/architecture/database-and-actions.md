---
title: Database & Protected Actions
description: Type-safe PostgreSQL access with Drizzle ORM and standardized Server Actions using createAction and createProtectedAction.
section: architecture
order: 3
---

All mutations flow through Zod-validated Server Actions that return a discriminated `ActionResult<T>` rather than throwing uncaught errors to the client.

## `ActionResult<T>` Contract

Defined in `src/shared/lib/action.ts` and `src/shared/types/action.ts`:

```ts title="src/shared/types/action.ts"
export type ActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };
```

## Writing a Protected Server Action

Use `createProtectedAction` from `@/features/auth/services/action`. It verifies the BetterAuth session, injects `ctx.user` and `ctx.session`, validates `input` via Zod, and catches `ActionError` cleanly.

```ts title="src/features/example/services/item-actions.ts"
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createProtectedAction } from "@/features/auth/services/action";
import { db } from "@/features/db";

const createItemSchema = z.object({
  title: z.string().min(2).max(120),
});

export const createItemAction = createProtectedAction({
  schema: createItemSchema,
  handler: async ({ input, ctx }) => {
    // Perform authorized Drizzle query scoped by ctx.user.id
    revalidatePath("/dashboard");
    return { title: input.title, ownerId: ctx.user.id };
  },
});
```

## Database Migrations Workflow

Schemas live in `src/features/db/schemas/` (`auth.ts`, `blog.ts`, `pwa.ts`) and are exported through `src/features/db/index.ts`.

```bash title="Terminal"
# 1. Edit schema in src/features/db/schemas/*.ts
# 2. Generate SQL migration
pnpm run db:generate

# 3. Apply migration to PostgreSQL
pnpm run db:migrate
```

> [!CAUTION]
> Always derive identity from `ctx.user.id` on the server—never trust a `userId` or `authorId` passed from client inputs.

