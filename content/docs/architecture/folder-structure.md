---
title: Folder Structure
description: How routes, feature vertical slices, shared UI, database schemas, and documentation are organized across the repository.
section: architecture
order: 1
---

Launchpad separates routing (`src/app`), domain slices (`src/features`), and cross-cutting UI/utilities (`src/shared`).

## Top-Level Layout

```text title="Repository Tree"
launchpad/
├── AGENTS.md                 # AI assistant specification & recipes
├── GLOSSARY.md               # Canonical domain terminology
├── compose.yaml              # Local PostgreSQL 16 Docker service
├── content/docs/             # Local Markdown documentation pages
├── docs/adr/                 # Architecture Decision Records
├── eslint.config.mjs         # Enterprise ESLint & boundary rules
├── next.config.ts            # cacheComponents, partialPrefetching, reactCompiler
├── public/sw.js              # PWA & Web Push service worker
└── src/
    ├── app/                  # Next.js App Router segments (thin wrappers)
    ├── features/             # Isolated domain feature slices
    └── shared/               # Reusable UI primitives, hooks, layouts, env
```

## Inside `src/app/`

Route groups organize layouts without polluting URLs:

- `src/app/(public)/`: Public pages (`/`, `/blog`, `/blog/[slug]`, `/blog/unsubscribe`, `/docs/[[...slug]]`) wrapped in `PublicLayout` with top `Header` and `AuthDialog`.
- `src/app/(protected)/`: Authenticated routes (`/onboarding`, `/dashboard`, `/dashboard/blogs`, `/dashboard/profile`, `/dashboard/settings`) gated by `getSession()`.
- `src/app/api/auth/[...all]/route.ts`: BetterAuth catch-all HTTP handler.
- `src/app/feed.xml/route.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`: SEO & RSS feeds.

## Inside `src/features/`

Each feature follows a predictable internal layout:

```text title="src/features/<feature>/"
src/features/<feature>/
├── components/               # Client & server UI components for this feature
├── config/                   # Feature flags, Zod schemas, constants
├── services/                 # Server Actions, DB queries, business logic
├── types/                    # Feature-specific TypeScript interfaces
└── utils/                    # Pure helper functions
```

Active feature modules: `auth`, `blog`, `db`, `docs`, `email`, `onboarding`, `profile`, `pwa`, `settings`.

## Inside `src/shared/`

- `src/shared/components/ui/`: Base UI + Tailwind primitives (`button`, `card`, `dialog`, `switch`, `avatar`, `tooltip`, etc.).
- `src/shared/components/dialogs/`: Global `DialogProvider` used with `useDialog()`.
- `src/shared/components/layouts/`: `Header`, `DashboardShell`, `SidebarProvider`, `MobileNav`.
- `src/shared/config/`: `header.ts`, `sidebar.ts`.
- `src/shared/hooks/`: `use-dialog.ts`, `use-local-storage-state.ts`, `use-keyboard-shortcut.ts`, `use-scroll-threshold.ts`.
- `src/shared/lib/`: `action.ts`, `env.ts`, `theme.ts`, `web-push.ts`, `utils.ts`, `fonts.ts`.

> [!IMPORTANT]
> Never place feature components or business logic inside `src/app/` or `src/shared/`. Keep `src/app/` files as thin route entrypoints that fetch initial server data and render feature components.

