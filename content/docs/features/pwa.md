---
title: PWA & Web Push
description: Service worker registration, install prompt, PostgreSQL-persisted Push Devices, and VAPID Web Push notifications.
section: features
order: 7
---

`src/features/pwa/` handles Progressive Web App registration (`public/sw.js`), install prompts, and Web Push **Push Device** subscriptions.

## Key Files

- `public/sw.js` — Service worker handling `push` and `notificationclick` events.
- `src/features/pwa/config/pwa.ts` — Feature toggle (`enabled`) reading `NEXT_PUBLIC_PWA_ENABLED`.
- `src/features/pwa/components/pwa-register.tsx` & `pwa-install-prompt.tsx`.
- `src/features/pwa/components/settings-push-notification-section.tsx` & `settings-admin-push-section.tsx`.
- `src/features/pwa/services/pwa-actions.ts` & `src/shared/lib/web-push.ts` — Shared `dispatchWebPushBatch()` utility.

## Configuration

Generate VAPID keys once and configure `.env`:

```bash title="Terminal"
pnpm exec web-push generate-vapid-keys
```

```dotenv title=".env"
NEXT_PUBLIC_PWA_ENABLED="true"
NEXT_PUBLIC_VAPID_PUBLIC_KEY="your-public-vapid-key"
VAPID_PUBLIC_KEY="your-public-vapid-key"
VAPID_PRIVATE_KEY="your-private-vapid-key"
VAPID_SUBJECT="mailto:admin@example.com"
ADMIN_EMAILS="admin@example.com"
```

## Usage

- Members opt in or out of browser push notifications on `/dashboard/settings`.
- Admins listed in `ADMIN_EMAILS` see the broadcast test card (`SettingsAdminPushSection`).
- Blog authors can dispatch Web Push **Article Alerts** on publish via `PublishNotifyDialog`.

## Removing PWA & Web Push

1. Set `NEXT_PUBLIC_PWA_ENABLED="false"` in `.env` to disable registration and UI without deleting files.
2. To remove completely: remove `<PwaRegister />` from `src/app/layout.tsx`, remove PWA components from `src/app/(protected)/dashboard/settings/page.tsx`, delete `src/features/pwa/`, `src/shared/lib/web-push.ts`, `src/app/manifest.ts`, and `public/sw.js`, and clean up `sendBlogPushAlerts` in `src/features/blog/services/notification-actions.ts`.

