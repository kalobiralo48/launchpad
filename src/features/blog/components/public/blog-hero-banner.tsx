import { ArrowRightIcon, ClockIcon, StarIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { type JSX } from "react";

import type { BlogPostListItem } from "../../types/blog";

export function BlogHeroBanner({ post }: { post: BlogPostListItem }): JSX.Element {
  return (
    <article className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card transition-all hover:border-primary/40 shadow-sm">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <Link
          href={`/blog/${post.slug}`}
          className="relative h-64 lg:h-auto lg:col-span-7 overflow-hidden bg-muted/20"
        >
          {post.coverImage ? (
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              priority
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-muted/30 font-mono text-sm text-muted-foreground">
              Featured Cover Banner
            </div>
          )}
          <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent lg:hidden" />
        </Link>

        <div className="flex flex-col justify-between p-6 lg:p-8 lg:col-span-5">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-amber-500 uppercase tracking-wider font-mono">
                <StarIcon className="size-3 fill-amber-500" />
                <span>Featured Guide</span>
              </span>

              {post.category ? (
                <span
                  className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                  style={{
                    borderColor: `${post.category.color ?? "#3b82f6"}40`,
                    backgroundColor: `${post.category.color ?? "#3b82f6"}20`,
                    color: post.category.color ?? "var(--foreground)",
                  }}
                >
                  {post.category.name}
                </span>
              ) : null}
            </div>

            <Link href={`/blog/${post.slug}`}>
              <h2 className="text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-foreground/80 md:text-2xl">
                {post.title}
              </h2>
            </Link>

            {post.excerpt ? (
              <p className="line-clamp-3 text-xs text-muted-foreground leading-relaxed">
                {post.excerpt}
              </p>
            ) : null}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-border/50 pt-4">
            <div className="flex items-center gap-2.5">
              {post.author.image ? (
                <div className="relative size-7 overflow-hidden rounded-full border border-border">
                  <Image
                    src={post.author.image}
                    alt={post.author.name}
                    fill
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="flex size-7 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background">
                  {post.author.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="flex flex-col">
                <span className="text-xs font-medium text-foreground">
                  {post.author.name}
                </span>
                <span className="flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
                  <ClockIcon className="size-2.5" />
                  <span>{post.readingTimeMinutes} min read</span>
                </span>
              </div>
            </div>

            <Link
              href={`/blog/${post.slug}`}
              className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:underline"
            >
              <span>Read Guide</span>
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
