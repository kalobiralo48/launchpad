---
title: What's Next
description: Recommended customization sequence after booting Launchpad locally, including branding, feature toggles, and AI-assisted development.
section: getting-started
order: 3
---

Once `pnpm run dev` is running, work through these high-leverage steps to tailor Launchpad to your product.

## 1. Brand Identity & Navigation

- Update your brand name, navigation items, and dropdown links in `src/shared/config/header.ts`.
- Customize the SVG logo mark in `src/shared/components/ui/logo.tsx` and semantic color tokens in `src/app/globals.css`.
- Update domain terms in `GLOSSARY.md` (`Member`, `Handle`, `Identity Card`, `Article Alert`, etc.) so both your team and AI agents speak one ubiquitous language.

## 2. Configure or Trim Optional Features

Every major capability is self-contained. Review the **Configure / Use / Remove** guides under **Features**:

- Enable or disable multi-step onboarding in `src/features/onboarding/config/onboarding.ts` (`enabled: true | false`).
- Configure Google/GitHub OAuth credentials, Passkey RP settings, and 2FA in [Authentication](/docs/features/auth).
- Toggle PWA & Web Push notifications via `NEXT_PUBLIC_PWA_ENABLED` and VAPID keys in [PWA & Web Push](/docs/features/pwa).
- Configure blog categories, reading time, and `Article Alerts` in [Blog CMS](/docs/features/blog).

## 3. Set Up Your AI Coding Assistant

Open `AGENTS.md` at the repo root. It is pre-structured for Antigravity, Claude Code, Cursor, and Codex with:

- Strict module boundary rules (`app` -> `features` + `shared`)
- Next.js 16 `cacheComponents: true` & `<Activity>` state rules
- Copy-paste scaffolding recipes for adding features, tables, and Server Actions

> [!TIP]
> Before committing any AI-generated or manual change, always run the full quality gate: `pnpm exec tsc --noEmit && pnpm run lint && pnpm run build`.

