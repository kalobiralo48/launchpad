"use client";

import {
  BarChart3Icon,
  CheckCircle2Icon,
  FileTextIcon,
  FolderIcon,
} from "lucide-react";
import type { JSX } from "react";

import type { BlogPostListItem, BlogPostStatus } from "../../types/blog";
import {
  mergeOptimisticBlogPosts,
  useOptimisticBlogOverlay,
} from "../../utils/optimistic-blog-store";

interface BlogMetricsBarProps {
  posts: BlogPostListItem[];
  total: number;
  publishedCount: number;
  draftCount: number;
  categoryCount: number;
  statusFilter: BlogPostStatus | "all";
  search: string;
}

export function BlogMetricsBar({
  posts,
  total,
  publishedCount,
  draftCount,
  categoryCount,
  statusFilter,
  search,
}: BlogMetricsBarProps): JSX.Element {
  const overlay = useOptimisticBlogOverlay();
  const merged = mergeOptimisticBlogPosts(posts, overlay, {
    status: statusFilter,
    search,
  });

  const displayTotal = Math.max(0, total + merged.totalDelta);
  const displayPublished = Math.max(0, publishedCount + merged.publishedDelta);
  const displayDrafts = Math.max(0, draftCount + merged.draftDelta);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div className="flex flex-col gap-1 rounded-2xl border border-border/60 bg-card p-4 shadow-2xs">
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
          <FileTextIcon className="size-3.5" />
          <span>Total Articles</span>
        </span>
        <span className="font-mono text-xl font-bold text-foreground">
          {displayTotal}
        </span>
      </div>

      <div className="flex flex-col gap-1 rounded-2xl border border-border/60 bg-card p-4 shadow-2xs">
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-500">
          <CheckCircle2Icon className="size-3.5" />
          <span>Published</span>
        </span>
        <span className="font-mono text-xl font-bold text-emerald-500">
          {displayPublished}
        </span>
      </div>

      <div className="flex flex-col gap-1 rounded-2xl border border-border/60 bg-card p-4 shadow-2xs">
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
          <BarChart3Icon className="size-3.5" />
          <span>Drafts</span>
        </span>
        <span className="font-mono text-xl font-bold text-muted-foreground">
          {displayDrafts}
        </span>
      </div>

      <div className="flex flex-col gap-1 rounded-2xl border border-border/60 bg-card p-4 shadow-2xs">
        <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
          <FolderIcon className="size-3.5" />
          <span>Categories</span>
        </span>
        <span className="font-mono text-xl font-bold text-foreground">
          {categoryCount}
        </span>
      </div>
    </div>
  );
}
