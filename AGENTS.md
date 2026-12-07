<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# StarterKit — AI Engineering & Architecture Guide

You are working in **StarterKit**, a production Next.js 16 (`16.4.6`) full-stack workspace platform using React 19, TypeScript (strict), Tailwind CSS v4, Drizzle ORM + PostgreSQL 16, BetterAuth, TipTap v3, Nodemailer, and `web-push`.

Follow every invariant below without exception.

---

## 1. Domain & Documentation Sources of Truth

- **`GLOSSARY.md`**: Canonical domain vocabulary (**Member**, **Identity Card**, **Handle**, **Avatar**, **Onboarding Step**, **Subscriber**, **Push Device**, **Article Alert**). Use these exact terms in UI copy, docs, and types.
- **`docs/adr/`**: Architecture Decision Records explaining non-obvious structural trade-offs (e.g., `0001-activity-state-and-cache-sync.md`).
- **`content/docs/`**: Local developer documentation rendered at `/docs` via `src/features/docs/`. Update matching `.md` files whenever adding, configuring, or removing a feature.
- **`src/shared/lib/env.ts`**: Runtime Zod schema for all server and client environment variables.

---

## 2. Architectural & ESLint Boundaries (Enforced by `eslint.config.mjs`)

### Module Dependency Graph (`boundaries/dependencies`)

- `src/app/**` -> may import `app`, `feature`, `shared`. Keep route files thin: fetch initial server data, check `getSession()`, and render feature components.
- `src/features/<name>/**` -> may import `shared`, files inside the **same** `<name>` feature, `db`, and `auth`. Cross-feature imports between sibling features are **forbidden** (only `auth -> email` and `blog -> email` are explicitly permitted).
- `src/shared/**` -> may import `shared` only. **Never** import `@/features/*` or `src/app/*` from `src/shared/`.

### Code Quality & Style Gate

- **Filenames**: Strictly `kebab-case` (`eslint-plugin-check-file`).
- **Types**: Zero `any`, zero unsafe casts, explicit return types on functions and React components (`JSX.Element`, `Promise<void>`, etc.).
- **Function Limits**: `max-lines-per-function <= 120`, `complexity <= 15`, no nested ternaries (`no-nested-ternary`). Extract small single-purpose helpers cleanly.
- **Imports**: Order strictly (`external` -> blank line -> `@/` aliases -> blank line -> `./` or `../` relative).
- **Suppressed Rules**: Any `eslint-disable-next-line` requires an inline `-- reason` comment (`eslint-comments/require-description`).

---

## 3. Non-Negotiable Runtime Invariants

### A. Next.js 16 Cache Components & React `<Activity>`

`next.config.ts` enables `cacheComponents: true`, `partialPrefetching: true`, and `reactCompiler: true`. Visited routes stay preserved in memory via React `<Activity>` rather than unmounting on navigation:

1. **Never freeze server props in `useState(initialProp)`**: Use React `useOptimistic(serverProp, reducer)` inside `startTransition`, derive directly from props, or key edit forms by server version (`key={\`${id}-${updatedAt.toISOString()}\`}`).
2. **Coordinate mutations & navigation**:
   - Server Actions call `revalidatePath(...)` on **all** affected routes (including cross-feature pages such as `/dashboard/profile` + `/dashboard/settings`, or `/blog`, `/blog/[slug]`, `/feed.xml`, `/sitemap.xml`).
   - Never call `revalidatePath` during Server Component render.
   - Client handlers call `router.refresh()` after Server Actions or client SDK mutations (`authClient.twoFactor.*`, `authClient.passkey.*`, `authClient.signOut`).
3. **Sync BetterAuth's client session store**: After direct Drizzle updates to `user` (`updateProfileAction`, `completeOnboardingAction`, `deleteAccountAction`), call `await syncAuthClientSession()` from `@/features/auth/client` before/alongside `router.refresh()`.
4. **Dynamic request-time routes**: Routes reading `getSession()`, `cookies()`, `headers()`, or dynamic `searchParams` without `<Suspense>` export `export const instant = false;`.

### B. Protected Server Actions & Database Access

- Wrap authenticated mutations in `createProtectedAction({ schema, handler })` from `@/features/auth/services/action`. Always scope queries by `ctx.user.id`—never trust client-supplied `userId` or `authorId`.
- Return typed data (wrapped automatically in `ActionResult<T>`) or throw `ActionError("message")` for expected domain failures.
- Place Drizzle schemas in `src/features/db/schemas/*.ts`, re-export in `src/features/db/index.ts`, and run `pnpm run db:generate` + `pnpm run db:migrate`.

---

## 4. Standard AI Task Playbooks

### Adding a New Feature (`<feature>`)

1. Update `GLOSSARY.md` with any new domain concepts.
2. Add Drizzle schema in `src/features/db/schemas/<feature>.ts`, export from `src/features/db/index.ts`, and migrate (`pnpm run db:generate && pnpm run db:migrate`).
3. Create `src/features/<feature>/{components,config,services,types,utils}/` using `kebab-case` filenames.
4. Implement Zod schemas in `config/`, `createProtectedAction` mutations in `services/<feature>-actions.ts`, and `useOptimistic` + `router.refresh()` client UI in `components/`.
5. Mount thin `page.tsx` routes under `src/app/(protected)/dashboard/<feature>/` or `src/app/(public)/<feature>/`, add navigation links in `src/shared/config/sidebar.ts` or `header.ts`, and document the feature in `content/docs/features/<feature>.md`.

### Configuring or Removing an Existing Feature

- **Disable safely via config**: Check feature toggles first (`onboardingConfig.enabled` in `src/features/onboarding/config/onboarding.ts`, `pwaConfig.enabled` via `NEXT_PUBLIC_PWA_ENABLED`, optional OAuth/SMTP/VAPID vars in `.env`).
- **Remove cleanly**: Follow the **How to Remove Safely** section in `content/docs/features/<feature>.md`, delete its `src/app/` routes + `src/features/<feature>/` directory, clean up navigation/sitemap references, and verify with the gate below.

---

## 5. Mandatory Verification Gate

Before concluding any task, run and confirm zero errors and zero warnings:

```bash
pnpm exec tsc --noEmit && pnpm run lint && pnpm run build
```
