---
title: Blog CMS & Article Alerts
description: Notion-like TipTap block editor, categories & tags, SEO inspector, public journal, RSS/sitemap feeds, and Push + Email Article Alerts.
section: features
order: 8
badge: TipTap v3
---

`src/features/blog/` is a full PostgreSQL-backed publishing CMS covering author authoring (`/dashboard/blogs/*`), public reading (`/blog`, `/blog/[slug]`), and subscriber **Article Alerts**.

## Key Files

- `src/features/blog/components/editor/` — `BlogEditorForm`, `TiptapEditor` (slash commands, inline image upload, task lists), `NotionPropertiesTable`, `NotionSeoInspector`, `PublishNotifyDialog`, `CategoryModal`.
- `src/features/blog/components/dashboard/` — `BlogDataTable`, `BlogMetricsBar`, `BlogTableToolbar`.
- `src/features/blog/components/public/` — `BlogHeroBanner`, `BlogCard`, `BlogSubscribeCard`, `BlogCategoryFilter`, `BlogTableOfContents`, `BlogJsonLd`.
- `src/features/blog/services/` — `post-actions.ts`, `post-queries.ts`, `category-actions.ts`, `notification-actions.ts`, `seed-categories.ts`.
- `src/features/blog/utils/optimistic-blog-store.ts` — Instant 0ms create/edit/delete state overlay across redirects.

## Configuration

- Default categories are seeded automatically via `seedBlogCategories()`.
- Limits and defaults (`DEFAULT_POSTS_PER_PAGE`, slug rules) live in `src/features/blog/config/blog.ts`.
- Ensure SMTP and/or VAPID env vars are set to deliver live **Article Alerts** on publish.

## Usage

1. Navigate to `/dashboard/blogs` and click **New Article** (`/dashboard/blogs/new`).
2. Write with `/` slash commands, add tags/category/cover, and click **Publish** to open `PublishNotifyDialog`.
3. Choose whether to dispatch Browser Push and/or formatted HTML Email newsletters (`after()` runs asynchronously so publishing stays fast).
4. Readers subscribe on `/blog` or `/dashboard/settings` and can unsubscribe in one click via `/blog/unsubscribe?token=...`.

## Removing the Blog CMS

1. Remove the `"Blog"` link in `src/shared/config/header.ts` and `"Blog CMS"` in `src/shared/config/sidebar.ts`.
2. Delete `src/app/(public)/blog/`, `src/app/(protected)/dashboard/blogs/`, `src/app/feed.xml/`, and `src/features/blog/`.
3. Remove blog post/category queries from `src/app/sitemap.ts`, `src/app/robots.ts`, `blog-published.html` / `sendBlogPublishedEmail` from `src/features/email/`, and the `blog -> email` rule in `eslint.config.mjs`.

