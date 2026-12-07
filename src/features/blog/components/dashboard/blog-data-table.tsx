"use client";

import {
  AlertCircleIcon,
  EyeIcon,
  FileTextIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { startTransition, useOptimistic, useState, type JSX } from "react";

import { Button } from "@/shared/components/ui/button";

import { deleteBlogPostAction } from "../../services/post-actions";
import type { BlogPostListItem, BlogPostStatus } from "../../types/blog";
import {
  clearOptimisticBlogEntry,
  mergeOptimisticBlogPosts,
  recordOptimisticBlogDelete,
  useOptimisticBlogOverlay,
} from "../../utils/optimistic-blog-store";

import { BlogStatusBadge } from "./blog-status-badge";

function EmptyBlogState(): JSX.Element {
  return (
    <div className="flex font-secondary flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-muted/10 py-16 px-4 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary shadow-xs">
        <FileTextIcon className="size-6" />
      </div>
      <h3 className="mt-4 text-lg font-medium text-foreground">
        No articles published yet
      </h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground leading-relaxed">
        Start creating your first article using the Notion-like block editor with slash commands and SEO previews.
      </p>
      <Link href="/dashboard/blogs/new" className="mt-5">
        <Button size="sm" className="rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90">
          <PlusIcon className="size-3.5" />
          <span>Create Article</span>
        </Button>
      </Link>
    </div>
  );
}

function PostActionButtons({
  post,
  onDelete,
}: {
  post: BlogPostListItem;
  onDelete: (id: string) => void;
}): JSX.Element {
  return (
    <div className="flex items-center justify-end gap-1">
      {post.status === "published" ? (
        <Link
          href={`/blog/${post.slug}`}
          target="_blank"
          aria-label={`View live post ${post.title}`}
          className="flex size-7 items-center justify-center rounded-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          title="View Live Post"
        >
          <EyeIcon className="size-3.5" />
        </Link>
      ) : null}

      <Link
        href={`/dashboard/blogs/${post.id}/edit`}
        aria-label={`Edit post ${post.title}`}
        className="flex size-7 items-center justify-center rounded-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        title="Edit Post"
      >
        <PencilIcon className="size-3.5" />
      </Link>

      <button
        type="button"
        aria-label={`Delete post ${post.title}`}
        onClick={() => {
          onDelete(post.id);
        }}
        className="flex size-7 items-center justify-center rounded-xs text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
        title="Delete Post"
      >
        <Trash2Icon className="size-3.5" />
      </button>
    </div>
  );
}

function PostTableRow({
  post,
  onDelete,
}: {
  post: BlogPostListItem;
  onDelete: (id: string) => void;
}): JSX.Element {
  return (
    <tr className="border-b border-border/50 text-xs transition-colors hover:bg-muted/15">
      <td className="p-3">
        <div className="flex items-center gap-3">
          {post.coverImage ? (
            <div className="relative size-10 shrink-0 overflow-hidden rounded-md border border-border/60 bg-muted/20">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border/60 bg-muted/30 text-muted-foreground font-mono text-[10px]">
              DOC
            </div>
          )}
          <div className="flex flex-col min-w-0">
            <Link
              href={`/dashboard/blogs/${post.id}/edit`}
              className="truncate font-medium text-foreground hover:underline"
            >
              {post.title}
            </Link>
            <span className="truncate text-[11px] font-mono text-muted-foreground">
              /blog/{post.slug}
            </span>
          </div>
        </div>
      </td>

      <td className="p-3">
        {post.category ? (
          <span
            className="inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium"
            style={{
              borderColor: `${post.category.color ?? "#3b82f6"}30`,
              backgroundColor: `${post.category.color ?? "#3b82f6"}15`,
              color: post.category.color ?? "var(--foreground)",
            }}
          >
            {post.category.name}
          </span>
        ) : (
          <span className="text-[11px] text-muted-foreground">Uncategorized</span>
        )}
      </td>

      <td className="p-3">
        <BlogStatusBadge status={post.status} />
      </td>

      <td className="p-3 text-muted-foreground">
        <span className="inline-flex items-center gap-1 font-mono text-xs">
          <EyeIcon className="size-3 text-muted-foreground/80" />
          <span>{post.views}</span>
        </span>
      </td>

      <td className="p-3 text-[11px] font-mono text-muted-foreground">
        {post.updatedAt.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })}
      </td>

      <td className="p-3 text-right">
        <PostActionButtons post={post} onDelete={onDelete} />
      </td>
    </tr>
  );
}

export function BlogDataTable({
  posts: initialPosts,
  statusFilter = "all",
  search = "",
}: {
  posts: BlogPostListItem[];
  statusFilter?: BlogPostStatus | "all";
  search?: string;
}): JSX.Element {
  const router = useRouter();
  const overlay = useOptimisticBlogOverlay();
  const merged = mergeOptimisticBlogPosts(initialPosts, overlay, {
    status: statusFilter,
    search,
  });

  const [posts, removeOptimisticPost] = useOptimistic(
    merged.items,
    (state: BlogPostListItem[], deletedId: string) =>
      state.filter((item) => item.id !== deletedId),
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleDelete = (id: string): void => {
    if (!window.confirm("Are you sure you want to delete this article?")) return;

    setDeleteError(null);
    startTransition(async () => {
      removeOptimisticPost(id);
      recordOptimisticBlogDelete(id);

      const res = await deleteBlogPostAction({ id });
      if (!res.success) {
        clearOptimisticBlogEntry(id);
        setDeleteError(res.error);
        return;
      }

      router.refresh();
    });
  };

  if (posts.length === 0) {
    return (
      <>
        {deleteError ? (
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
            <AlertCircleIcon className="size-4 shrink-0" />
            <span>{deleteError}</span>
          </div>
        ) : null}
        <EmptyBlogState />
      </>
    );
  }

  return (
    <div className="space-y-3">
      {deleteError ? (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
          <AlertCircleIcon className="size-4 shrink-0" />
          <span>{deleteError}</span>
        </div>
      ) : null}
      <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border/60 bg-muted/30 text-[11px] font-medium text-muted-foreground uppercase font-secondary">
                <th className="p-3">Article Title & Path</th>
                <th className="p-3">Category</th>
                <th className="p-3">Status</th>
                <th className="p-3">Views</th>
                <th className="p-3">Last Updated</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <PostTableRow
                  key={post.id}
                  post={post}
                  onDelete={handleDelete}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
