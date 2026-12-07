---
title: Introduction
description: A production-ready Next.js 16 full-stack starter kit with strict feature isolation, PostgreSQL + Drizzle ORM, BetterAuth, a Notion-style Blog CMS, and AI-ready conventions.
section: getting-started
order: 1
badge: Core
---

Launchpad is a modular full-stack workspace platform engineered for teams and AI-assisted development. Every capability lives inside an isolated vertical slice under `src/features/`, enforced at lint time by `eslint-plugin-boundaries`.

## Core Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| Framework | Next.js `16.4.6` (App Router, Turbopack) | Cache Components, Partial Prefetching, React Compiler |
| UI & Styling | React 19, Tailwind CSS v4, Base UI, Lucide | Accessible primitives and OKLCH semantic themes |
| Database | PostgreSQL 16 + Drizzle ORM | Type-safe schema, relational queries, SQL migrations |
| Authentication | BetterAuth | Email/password, OAuth, Email OTP, 2FA TOTP, Passkeys |
| Rich Editor | TipTap v3 | Notion-like block editor with slash commands & media |
| Notifications | Nodemailer SMTP + `web-push` | Editorial HTML emails and VAPID Web Push alerts |
| Quality Gate | TypeScript strict + ESLint 9 | Architectural boundary, complexity, and security checks |

## Design Philosophy

- **Vertical Feature Slices**: Pages in `src/app/` stay thin. Business logic, schemas, actions, and components live inside `src/features/<name>/`.
- **Zero-Boilerplate Safety**: Protected mutations use `createProtectedAction` with Zod schemas and typed `ActionResult<T>` responses.
- **Activity-Safe Navigation**: Because Next.js `cacheComponents: true` preserves visited routes in React `<Activity>`, interactive components use `useOptimistic`, URL-synced inputs, and `router.refresh()` instead of frozen `useState(initialProp)`.
- **AI-Native Guardrails**: Root [AGENTS.md](/docs/architecture/code-quality-and-eslint) and `GLOSSARY.md` keep human and AI contributors aligned on naming, boundaries, and verification.

> [!TIP]
> Ready to boot the workspace locally? Continue to [Quick Start](/docs/getting-started/quick-start).

