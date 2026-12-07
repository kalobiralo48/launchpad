import { ClockIcon, EyeIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { type JSX } from "react";

import type { BlogPostListItem } from "../../types/blog";

export function BlogCard({ post }: { post: BlogPostListItem }): JSX.Element {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-card transition-all hover:border-primary/40 hover:shadow-md">
      <Link href={`/blog/${post.slug}`} className="relative h-48 w-full overflow-hidden bg-muted/20">
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-muted/30 font-mono text-xs text-muted-foreground">
            No Cover Image
          </div>
        )}
        {post.category ? (
          <span
            className="absolute top-3 left-3 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-md"
            style={{
              borderColor: `${post.category.color ?? "#3b82f6"}40`,
              backgroundColor: `${post.category.color ?? "#3b82f6"}25`,
              color: post.category.color ?? "var(--foreground)",
            }}
          >
            {post.category.name}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3 text-[11px] text-muted-foreground font-mono">
            <span>
              {post.publishedAt
                ? post.publishedAt.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "Recent"}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <ClockIcon className="size-3" />
              <span>{post.readingTimeMinutes} min read</span>
            </span>
          </div>

          <Link href={`/blog/${post.slug}`}>
            <h2 className="line-clamp-2 text-base font-bold tracking-tight text-foreground group-hover:text-foreground/80 md:text-lg">
              {post.title}
            </h2>
          </Link>

          {post.excerpt ? (
            <p className="line-clamp-2 text-xs text-muted-foreground leading-relaxed">
              {post.excerpt}
            </p>
          ) : null}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-border/50 pt-3">
          <div className="flex items-center gap-2">
            {post.author.image ? (
              <div className="relative size-6 overflow-hidden rounded-full border border-border">
                <Image
                  src={post.author.image}
                  alt={post.author.name}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex size-6 items-center justify-center rounded-full bg-foreground text-[10px] font-semibold text-background">
                {post.author.name.charAt(0).toUpperCase()}
              </div>
            )}
            <span className="text-xs font-medium text-foreground">
              {post.author.name}
            </span>
          </div>

          <span className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
            <EyeIcon className="size-3" />
            <span>{post.views}</span>
          </span>
        </div>
      </div>
    </article>
  );
}
