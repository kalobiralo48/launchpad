---
title: Quick Start
description: Set up environment variables, start PostgreSQL via Docker Compose, run Drizzle migrations, and launch the Next.js development server.
section: getting-started
order: 2
---

Get Launchpad running locally in under five minutes.

## Prerequisites

- **Node.js** `20+` (Node 24 recommended)
- **pnpm** (`packageManager: pnpm@12.10.1`)
- **Docker** (for local PostgreSQL via `compose.yaml`, or an external PostgreSQL 16+ instance)

## 1. Install Dependencies

```bash title="Terminal"
pnpm install
```

## 2. Configure Environment Variables

Create `.env` in the repository root. Required and optional variables are validated at runtime in `src/shared/lib/env.ts`:

```dotenv title=".env"
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/starter_kit"

# BetterAuth
BETTER_AUTH_SECRET="replace-with-a-32-plus-char-random-secret"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Passkeys (Optional)
PASSKEY_RP_ID="localhost"
PASSKEY_RP_NAME="Launchpad"

# Google / GitHub OAuth (Optional)
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""

# SMTP Email (Optional - falls back to console mock if omitted)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="465"
SMTP_USER=""
SMTP_PASS=""
EMAIL_FROM="noreply@starterkit.local"

# Web Push & Admin (Optional)
NEXT_PUBLIC_PWA_ENABLED="true"
NEXT_PUBLIC_VAPID_PUBLIC_KEY=""
VAPID_PUBLIC_KEY=""
VAPID_PRIVATE_KEY=""
VAPID_SUBJECT="mailto:admin@starterkit.local"
ADMIN_EMAILS=""
```

> [!NOTE]
> When `SMTP_USER` or `SMTP_PASS` is omitted, `src/features/email/services/email-service.ts` logs rendered emails safely to the server console instead of failing auth or blog publishing flows.

## 3. Start PostgreSQL & Migrate Schema

```bash title="Terminal"
pnpm run db:up
pnpm run db:migrate
```

`pnpm run db:up` boots `postgres:16-alpine` from `compose.yaml` (`starter_kit` database on `127.0.0.1:5432`). `pnpm run db:migrate` applies all SQL migrations under `src/features/db/migrations/`.

## 4. Launch Development Server

```bash title="Terminal"
pnpm run dev
```

Visit `http://localhost:3000` to explore the landing page, `/docs` for documentation, `/blog` for the public blog, and sign up to enter `/onboarding` and `/dashboard`.

