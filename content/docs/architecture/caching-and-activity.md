---
title: Caching & React Activity Sync
description: Understanding Next.js 16 Cache Components, React Activity route preservation, useOptimistic mutations, and BetterAuth client session sync.
section: architecture
order: 4
---

`next.config.ts` enables `cacheComponents: true`, `partialPrefetching: true`, and `reactCompiler: true` on Next.js `16.4.6`. Understanding how these flags behave prevents stale UI bugs across client navigations.

## Why `useState(initialProp)` Breaks Under `<Activity>`

With `cacheComponents: true`, Next.js preserves up to 3 visited route segments in memory via React `<Activity>` instead of unmounting them on navigation. When a Server Component re-renders and streams fresh props back into a preserved Client Component, React **does not re-run** `useState(initialProp)`.

### Rules for Every Client Component

1. **Derive or use `useOptimistic(serverProp, reducer)`**: Never copy server arrays/booleans into unsynchronized `useState`. React 19 `useOptimistic` automatically reflects updated server props while giving 0ms optimistic feedback inside `startTransition`.
2. **Key edit forms by server version**: On edit pages such as `/dashboard/blogs/[id]/edit`, pass `key={\`${post.id}-${post.updatedAt.toISOString()}\`}` so updated DB records cleanly reinitialize form state and TipTap editors.
3. **Sync URL-driven inputs**: Filter inputs (`BlogTableToolbar`, `BlogCategoryFilter`) pair an active draft with URL `searchParams` so clicking "Clear filters" resets inputs without `setState` inside `useEffect`.

## Server & Client Refresh Rules

- **Never call `revalidatePath` during SSR render**: Perform cache invalidation only in Server Actions or Route Handlers.
- **Revalidate all affected routes**: When updating a record shown in multiple places (e.g., `/dashboard/profile` and `/dashboard/settings`, or `/blog`, `/blog/[slug]`, `/feed.xml`, `/sitemap.xml`), revalidate every affected path.
- **Call `router.refresh()` after mutations**: Client SDK calls (`authClient.twoFactor.*`, `authClient.passkey.addPasskey`, `authClient.signOut`) bypass Next.js's Server Action cache invalidation—always follow them with `router.refresh()`.
- **Sync BetterAuth's client atom**: After direct Drizzle mutations to the `user` table (`updateProfileAction`, `completeOnboardingAction`), call `await syncAuthClientSession()` from `@/features/auth/client` so public `Header` and `useSession()` hooks update immediately without a hard reload.

