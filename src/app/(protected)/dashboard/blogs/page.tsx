import type { Metadata } from "next";
import { redirect } from "next/navigation";
import React, { type JSX } from "react";

import { getSession } from "@/features/auth/services/session";
import { BlogDataTable } from "@/features/blog/components/dashboard/blog-data-table";
import { BlogMetricsBar } from "@/features/blog/components/dashboard/blog-metrics-bar";
import { BlogTableToolbar } from "@/features/blog/components/dashboard/blog-table-toolbar";
import {
  getCategoriesWithCount,
  getDashboardBlogPosts,
} from "@/features/blog/services/post-queries";
import { seedBlogCategories } from "@/features/blog/services/seed-categories";
import type { BlogPostStatus } from "@/features/blog/types/blog";

export const metadata: Metadata = {
  title: "Blog CMS • Studio Dashboard",
  description: "Manage articles, categories, drafts, and publication status.",
};

export const instant = false;

interface PageProps {
  searchParams: Promise<{
    status?: string;
    search?: string;
    page?: string;
  }>;
}

export default async function DashboardBlogsPage({
  searchParams,
}: PageProps): Promise<JSX.Element> {
  const session = await getSession();
  if (!session?.user) {
    redirect("/");
  }

  await seedBlogCategories();

  const params = await searchParams;
  const statusParam = params.status;
  const statusFilter: BlogPostStatus | "all" =
    statusParam === "draft" ||
      statusParam === "published" ||
      statusParam === "scheduled"
      ? statusParam
      : "all";

  const postsResult = await getDashboardBlogPosts(session.user.id, {
    status: statusFilter,
    search: params.search,
    page: params.page ? Number(params.page) : 1,
  });

  const categories = await getCategoriesWithCount();

  const publishedCount = postsResult.items.filter((p) => p.status === "published").length;
  const draftCount = postsResult.items.filter((p) => p.status === "draft").length;

  return (
    <div className="flex min-h-screen flex-col bg-background p-4 md:p-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <div className="flex font-secondary flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
            Workspace CMS
          </span>
          <h1 className=" text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            Blog & Documentation Studio
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Create, manage, and publish high-performance technical articles and guides with live SEO inspection.
          </p>
        </div>

        <BlogMetricsBar
          posts={postsResult.items}
          total={postsResult.total}
          publishedCount={publishedCount}
          draftCount={draftCount}
          categoryCount={categories.length}
          statusFilter={statusFilter}
          search={params.search ?? ""}
        />

        <BlogTableToolbar />

        <BlogDataTable
          posts={postsResult.items}
          statusFilter={statusFilter}
          search={params.search ?? ""}
        />
      </div>
    </div>
  );
}
