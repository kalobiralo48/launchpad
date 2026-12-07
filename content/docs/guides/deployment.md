---
title: Production Deployment
description: Checklist for environment variables, PostgreSQL migrations, SMTP/VAPID setup, and Next.js 16 production builds.
section: guides
order: 2
---

Use this checklist before deploying Launchpad to Vercel, Docker, or a Node.js host.

## 1. Environment Variables

Ensure production values are set for:

- `DATABASE_URL` — Managed PostgreSQL 16+ connection string (with SSL if required by host).
- `BETTER_AUTH_SECRET` — Strong 32+ character random secret (`openssl rand -base64 32`).
- `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` — Exact production `https://` origin (no trailing slash).
- `PASSKEY_RP_ID` — Production domain hostname (e.g. `app.yourdomain.com`).
- `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` & `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` — Production OAuth apps with `/api/auth/callback/google` and `/api/auth/callback/github`.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` — Valid SMTP credentials for verification emails and blog **Article Alerts**.
- `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` — Web Push VAPID keys.

## 2. Database Migrations

Run migrations against your production database during release:

```bash title="Terminal"
pnpm run db:migrate
```

## 3. Build & Start Verification

Verify clean compilation, strict lint rules, and Next.js production optimization before shipping:

```bash title="Terminal"
pnpm exec tsc --noEmit && pnpm run lint && pnpm run build
pnpm run start
```

> [!CAUTION]
> Never deploy with default development `BETTER_AUTH_SECRET` values or empty `ADMIN_EMAILS` if admin push broadcasting is enabled.

