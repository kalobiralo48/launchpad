---
title: Member Profile & Security
description: Notion-inspired profile page with optimistic Avatar & banner uploads, Handle editing, active sessions, OAuth connections, 2FA, and account deletion.
section: features
order: 5
---

`src/features/profile/` powers `/dashboard/profile` where **Members** manage their public identity and account security.

## Key Files

- `src/features/profile/components/notion-profile-cover.tsx` & `notion-profile-identity.tsx` — Optimistic banner/Avatar uploads via `useOptimistic` with automatic rollback on error.
- `src/features/profile/components/profile-edit-dialog.tsx` — Modal to edit display name and Handle (`@username`).
- `src/features/profile/components/profile-sessions-section.tsx` — Active session list with 0ms optimistic revocation.
- `src/features/profile/components/profile-connected-accounts-card.tsx` — Link/unlink OAuth providers synchronized with `/dashboard/settings`.
- `src/features/profile/components/profile-two-factor-view.tsx` & `profile-password-view.tsx` — Inline 2FA TOTP setup (preserving backup codes) and password management.
- `src/features/profile/components/profile-danger-section.tsx` — Sign out and permanent account deletion.

## Configuration

Avatar and cover uploads use `uploadProfileMedia` (`src/features/profile/utils/upload-media.ts`) and `src/features/profile/services/upload-media.ts`. Configure Cloudinary credentials in `.env` if using remote Cloudinary storage.

## Usage

`src/app/(protected)/dashboard/profile/page.tsx` fetches user session, password status, connected providers, and active sessions on the server, then passes them to the interactive profile sections.

## Removing the Profile Feature

1. Remove the `"Profile"` entry from `src/shared/config/sidebar.ts`.
2. Delete `src/app/(protected)/dashboard/profile/` and `src/features/profile/`.
3. Remove `/dashboard/profile` `revalidatePath` calls from `src/features/onboarding/services/complete-onboarding.ts` and `src/features/settings/services/settings-actions.ts`.

