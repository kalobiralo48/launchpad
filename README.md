# Launchpad

A production-ready full-stack Next.js 16 workspace starter kit built with React 19, TypeScript (strict), Tailwind CSS v4, Drizzle ORM + PostgreSQL 16, BetterAuth, TipTap v3, Nodemailer, and Web Push.

## Key Features

- **Authentication & Security**: Email/password sign-in & sign-up, OTP verification, password reset, Google/GitHub OAuth, WebAuthn Passkeys, Two-Factor Authentication (TOTP + backup codes), and active session management powered by **BetterAuth**.
- **5-Step Member Onboarding**: Interactive onboarding wizard with profile setup, live theme preview, sidebar & CMS walkthrough, and completion tracking.
- **Profile & Native Settings**: Studio Hero Identity Card, avatar/cover uploads, inline 2FA & password management, and a split-pane Settings workspace with search, theme preview cards, Article Alerts, Passkeys, and localization.
- **PostgreSQL Block Blog CMS**: TipTap v3 block editor with slash commands, SEO inspector, fullscreen preview, categories, RSS (`/feed.xml`), sitemap (`/sitemap.xml`), and Article Alert email/push notifications.
- **Built-in Docs Portal (`/docs`)**: Local Markdown documentation with server-side **Shiki** syntax highlighting, search dialog (`⌘K`), table of contents, and prev/next navigation.
- **PWA & Web Push**: Installable web app manifest, service worker, per-device push subscriptions, and an admin push broadcast panel.
- **Strict Architecture & Quality Gates**: Vertical feature slices under `src/features/` enforced by `eslint-plugin-boundaries`, `kebab-case` filenames, strict TypeScript, and Next.js 16 Cache Components.

## Tech Stack

- **Framework**: Next.js `16.4.6` (App Router, Turbopack, Cache Components, React Compiler)
- **UI**: React 19, Tailwind CSS v4, Base UI / shadcn components, Lucide icons, Motion
- **Database**: PostgreSQL 16 + Drizzle ORM
- **Auth**: BetterAuth + `@better-auth/passkey`
- **Editor & Docs**: TipTap v3 + Shiki

## Quick Start

### 1. Clone & install dependencies

```bash
git clone https://github.com/kalobiralo48/launchpad.git
cd launchpad
pnpm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Update `BETTER_AUTH_SECRET` (minimum 32 characters) and any optional OAuth, SMTP, Cloudinary, or VAPID keys you want to enable.

### 3. Start PostgreSQL & run migrations

```bash
pnpm run db:up
pnpm run db:migrate
```

### 4. Start the development server

```bash
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
| --- | --- |
| `pnpm run dev` | Start Next.js development server |
| `pnpm run build` | Create optimized production build |
| `pnpm run start` | Start production server |
| `pnpm run lint` | Run ESLint across the repository |
| `pnpm exec tsc --noEmit` | Run strict TypeScript typechecking |
| `pnpm run db:up` | Start local PostgreSQL 16 via Docker Compose |
| `pnpm run db:down` | Stop local PostgreSQL container |
| `pnpm run db:generate` | Generate Drizzle migrations |
| `pnpm run db:migrate` | Apply Drizzle migrations |
| `pnpm run db:studio` | Open Drizzle Studio |

## Project Structure

```text
src/
├── app/                # Thin Next.js App Router layouts & pages
├── features/           # Isolated vertical domain slices (auth, blog, db, docs, email, onboarding, profile, pwa, settings)
└── shared/             # Cross-cutting UI primitives, hooks, layouts, and config
content/docs/           # Markdown source files rendered at /docs
docs/adr/               # Architecture Decision Records
GLOSSARY.md             # Canonical domain vocabulary
AGENTS.md               # Engineering & architectural invariants
```

## Verification Gate

Before pushing changes, run:

```bash
pnpm exec tsc --noEmit && pnpm run lint && pnpm run build
```

## License

MIT — see [LICENSE](./LICENSE).
