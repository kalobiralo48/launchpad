---
title: Workspace Onboarding
description: Config-driven multi-step Member onboarding flow with live Identity Card preview, Handle validation, Avatar upload, and theme selection.
section: features
order: 4
---

`src/features/onboarding/` guides newly registered **Members** through workspace setup at `/onboarding` before entering `/dashboard`.

## Key Files

- `src/features/onboarding/config/onboarding.ts` — Master toggle (`enabled`), step definitions, and `redirectAfterOnboarding`.
- `src/features/onboarding/components/onboarding-container.tsx` — Multi-step controller syncing `syncAuthClientSession()` + `router.refresh()`.
- `src/features/onboarding/services/complete-onboarding.ts` — `completeOnboardingAction` persisting `onboardingCompleted`, Handle, name, and Avatar.

## Configuration

Toggle or customize steps in `src/features/onboarding/config/onboarding.ts`:

```ts title="src/features/onboarding/config/onboarding.ts"
export const onboardingConfig = {
  enabled: true,
  allowSkip: true,
  redirectAfterOnboarding: "/dashboard",
  // ...steps
};
```

Set `enabled: false` to bypass onboarding redirects in `DashboardLayout` (`src/app/(protected)/dashboard/layout.tsx`) without deleting code.

## Usage

Protected layouts automatically check `onboardingConfig.enabled && !session.user.onboardingCompleted` and redirect to `/onboarding`. When the Member completes or skips a step, `completeOnboardingAction` updates PostgreSQL, revalidates `/dashboard`, `/dashboard/profile`, `/onboarding`, `/`, and `/blog`, and refreshes the BetterAuth client session.

## Removing Onboarding Completely

1. Set `onboardingConfig.enabled = false` or remove the `onboardingConfig` import & redirect guard from `src/app/(protected)/dashboard/layout.tsx` and the onboarding `useEffect` in `src/app/(public)/layout.tsx`.
2. Delete `src/app/(protected)/onboarding/` and `src/features/onboarding/`.
3. Remove `onboardingCompleted` from `src/features/db/schemas/auth.ts` and `src/features/auth/config/auth.ts` if you do not need the flag in PostgreSQL.

