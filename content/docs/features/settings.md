---
title: Workspace Settings
description: Theme engine, PostgreSQL-synced Article Alerts, connected OAuth accounts, FIDO2 Passkeys, and regional preferences at /dashboard/settings.
section: features
order: 6
---

`src/features/settings/` provides centralized account and preference controls at `/dashboard/settings`.

## Key Files

- `src/features/settings/components/settings-theme-section.tsx` — Light / Dark / System selector backed by `localStorage` and `@/shared/lib/theme`.
- `src/features/settings/components/settings-notifications-section.tsx` — Includes PostgreSQL-synced **Article Alerts** (`user.blogEmailSubscribed`) using `useOptimistic`, plus local notification toggles.
- `src/features/settings/components/settings-accounts-section.tsx` — Connect/disconnect Google & GitHub OAuth accounts (synced with Profile).
- `src/features/settings/components/settings-passkeys-section.tsx` — Register WebAuthn/FIDO2 passkeys (`authClient.passkey.addPasskey` + `router.refresh()`) and remove passkeys optimistically.
- `src/features/settings/components/settings-regional-section.tsx` — Timezone, date format, and language preferences.
- `src/features/settings/services/settings-actions.ts` — `getUserAccounts`, `getUserPasskeys`, `getUserBlogEmailSubscription`, `updateBlogEmailSubscriptionAction`, `unlinkAccountAction`, `deletePasskeyAction`.

## Configuration

No separate environment variables are required for Settings; theme persistence uses `THEME_BOOTSTRAP_SCRIPT` and `<ThemeWatcher />` in `src/app/layout.tsx` to prevent theme flash across all public and dashboard routes.

## Usage

Render sections inside `src/app/(protected)/dashboard/settings/page.tsx` with server-fetched initial state (`accounts`, `passkeys`, `blogEmailSubscribed`).

## Removing or Trimming Sections

- To hide an individual card (for example Regional or Passkeys), remove its component from `src/app/(protected)/dashboard/settings/page.tsx`.
- To remove Settings completely, remove its link from `src/shared/config/sidebar.ts`, delete `src/app/(protected)/dashboard/settings/` and `src/features/settings/`, and remove `/dashboard/settings` revalidations from `profile-actions.ts` and `notification-actions.ts`.

