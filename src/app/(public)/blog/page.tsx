import type { Metadata } from "next";
import Link from "next/link";
import React, { type JSX } from "react";

import { BlogCard } from "@/features/blog/components/public/blog-card";
import { BlogCategoryFilter } from "@/features/blog/components/public/blog-category-filter";
import { BlogHeroBanner } from "@/features/blog/components/public/blog-hero-banner";
import { BlogSubscribeCard } from "@/features/blog/components/public/blog-subscribe-card";
import { getBlogEmailSubscriptionStatus } from "@/features/blog/services/notification-actions";
import {
  getCategoriesWithCount,
  getPublicBlogPosts,
} from "@/features/blog/services/post-queries";
import { seedBlogCategories } from "@/features/blog/services/seed-categories";

export const metadata: Metadata = {
  title: "Blog & Technical Guides • Launchpad",
  description:
    "In-depth architectural breakdowns, engineering guides, and design system patterns.",
};

export const instant = false;

interface BlogPageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    page?: string;
  }>;
}

export default async function BlogIndexPage({
  searchParams,
}: BlogPageProps): Promise<JSX.Element> {
  await seedBlogCategories();

  const params = await searchParams;
  const page = params.page ? Number(params.page) : 1;

  const [postsResult, categories, isBlogSubscribed] = await Promise.all([
    getPublicBlogPosts({
      categorySlug: params.category,
      search: params.search,
      page,
      limit: 9,
    }),
    getCategoriesWithCount(),
    getBlogEmailSubscriptionStatus(),
  ]);

  const featuredPost =
    !params.category && !params.search && page === 1
      ? postsResult.items.find((p) => p.featured) ?? postsResult.items[0]
      : undefined;

  const regularPosts = featuredPost
    ? postsResult.items.filter((p) => p.id !== featuredPost.id)
    : postsResult.items;

  return (
    <div className="flex min-h-screen flex-col bg-background py-8 px-4 md:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        {/* Page Title Header */}
        <div className="flex flex-col gap-2 max-w-2xl">
          <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
            Engineering & Design Journal
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Insights, Blueprints & Guides
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Curated walkthroughs on modern web architecture, distributed database strategies, and scalable interface design.
          </p>
        </div>

        {/* Featured Hero Banner */}
        {featuredPost ? <BlogHeroBanner post={featuredPost} /> : null}

        {/* Email Article Alerts Opt-In */}
        <BlogSubscribeCard initialSubscribed={isBlogSubscribed} />

        {/* Category Filter Pills & Search */}
        <BlogCategoryFilter
          categories={categories}
          totalPosts={postsResult.total}
        />

        {/* Articles Grid */}
        {regularPosts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {regularPosts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-muted/10 py-16 text-center">
            <h3 className="text-sm font-semibold text-foreground">
              No matching articles found
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Try adjusting your category filter or search keywords.
            </p>
            <Link
              href="/blog"
              className="mt-4 text-xs font-medium text-foreground underline underline-offset-4"
            >
              Clear filters
            </Link>
          </div>
        )}

        {/* Pagination Controls */}
        {postsResult.totalPages > 1 ? (
          <div className="flex items-center justify-center gap-2 pt-6 border-t border-border/60">
            {Array.from({ length: postsResult.totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              const isCurrent = pageNum === postsResult.page;
              return (
                <Link
                  key={pageNum}
                  href={`/blog?page=${pageNum}${params.category ? `&category=${params.category}` : ""}${params.search ? `&search=${params.search}` : ""}`}
                  className={`flex size-8.5 items-center justify-center rounded-full text-xs font-mono transition-colors ${
                    isCurrent
                      ? "bg-primary text-primary-foreground font-bold shadow-xs"
                      : "border border-border/70 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  {pageNum}
                </Link>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
