---
title: Database & ORM
description: PostgreSQL 16 Docker setup, Drizzle ORM schema organization, connection pooling, and SQL migrations.
section: features
order: 2
---

`src/features/db/` manages the PostgreSQL connection and all Drizzle ORM table definitions.

## Key Files

- `compose.yaml` — Local `postgres:16-alpine` service (`starter_kit` on port `5432`).
- `drizzle.config.ts` — Drizzle Kit config pointing to `src/features/db/schemas/*.ts` and `src/features/db/migrations/`.
- `src/features/db/client.ts` — Singleton `postgres` + `drizzle` client (`db`).
- `src/features/db/schemas/auth.ts` — `user`, `session`, `account`, `verification`, `twoFactor`, `passkey`.
- `src/features/db/schemas/blog.ts` — `blogPost`, `blogCategory`, `blogTag`, `blogPostTag`.
- `src/features/db/schemas/pwa.ts` — `pushSubscription`.

## Configuration

Set `DATABASE_URL` in `.env` and start the local container:

```bash title="Terminal"
pnpm run db:up
pnpm run db:migrate
```

Useful scripts in `package.json`:

| Command | Action |
| :--- | :--- |
| `pnpm run db:up` | Start local PostgreSQL container (`compose.yaml`) |
| `pnpm run db:down` | Stop local PostgreSQL container |
| `pnpm run db:generate` | Generate SQL migration from schema changes |
| `pnpm run db:migrate` | Apply pending migrations |
| `pnpm run db:push` | Push schema directly during rapid prototyping |
| `pnpm run db:studio` | Open Drizzle Studio UI |

## Usage

Import `db` and tables from `@/features/db`:

```ts title="Example Query"
import { eq } from "drizzle-orm";

import { db, user } from "@/features/db";

const rows = await db
  .select({ id: user.id, name: user.name })
  .from(user)
  .where(eq(user.id, userId))
  .limit(1);
```

## Removing or Swapping Schemas

To remove a domain schema (for example `blog.ts` or `pwa.ts`):

1. Remove its `export * from "./..."` line in `src/features/db/index.ts`.
2. Delete the schema file under `src/features/db/schemas/` and run `pnpm run db:generate` (or drop unused tables in PostgreSQL).

