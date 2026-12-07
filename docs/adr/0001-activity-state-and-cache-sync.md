# 0001. React Activity State Sync & Cache Revalidation Strategy

- **Status:** Accepted

## Context

`next.config.ts` enables `cacheComponents: true` and `partialPrefetching: true` on Next.js 16.4.6. With Cache Components enabled, Next.js preserves up to 3 visited route segments in memory using React `<Activity>` and merges refreshed RSC payloads without unmounting client subtrees or resetting `useState`. Furthermore, direct Drizzle Server Actions (`updateProfileAction`, `completeOnboardingAction`, `signOutAction`, `deleteAccountAction`) bypass BetterAuth's in-memory `authClient` session atom (`sessionAtom`), while `authClient.*` mutations bypass Next.js's Server Action cache-invalidation dispatcher.

## Decision

1. **Derive or optimistically layer server props instead of freezing `useState(initialProp)`:** Interactive lists, status badges, and toggles must consume current server props directly, use React `useOptimistic` (inside `startTransition`) with error rollback, or key client subtrees by server version timestamps (`updatedAt`) when full form reinitialization is required. Never copy server props into unsynchronized `useState`.
2. **Coordinate server invalidation and client refresh:** Server Actions call `revalidatePath` on all affected routes (including cross-feature pages such as `/dashboard/profile`, `/dashboard/settings`, `/blog`, `/blog/[slug]`, `/feed.xml`, and `/sitemap.xml`) and never call `revalidatePath` during Server Component render. Client navigation or client-SDK mutations explicitly trigger `router.refresh()`.
3. **Keep BetterAuth `useSession()` synchronized with server mutations:** Client handlers for profile, onboarding, sign-out, and account deletion explicitly notify/refetch `authClient` session state alongside `router.refresh()` so client components across `(public)` layouts stay aligned with PostgreSQL without full-page reloads.

## Consequences

- Navigating back to previously visited routes via `<Link>` or `router.push()` displays live database changes and updated counts without a browser hard reload.
- In-page actions update optimistically at 0ms and automatically revert with visible error messages if a server mutation fails.
- New client components added to the repo must avoid initializing mutable state from server props without synchronization or `useOptimistic`.
