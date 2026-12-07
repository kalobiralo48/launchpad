"use client";

import {
  ArrowLeftIcon,
  ClockIcon,
  LaptopIcon,
  SmartphoneIcon,
  TabletIcon,
  XIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useMemo, useState } from "react";

import { Header } from "@/shared/components/layouts/header";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";

import type { BlogAuthorSummary, BlogCategorySummary, BlogPostStatus } from "../../types/blog";
import { extractTableOfContents, injectHeadingIds } from "../../utils/toc";
import { BlogAuthorCard } from "../public/blog-author-card";
import { BlogShareButtons } from "../public/blog-share-buttons";
import { BlogTableOfContents } from "../public/blog-toc";

type DeviceMode = "desktop" | "tablet" | "mobile";

export interface NotionFullscreenPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  category: BlogCategorySummary | null;
  tags: string[];
  readingTime: number;
  status: BlogPostStatus;
  slug: string;
  author: BlogAuthorSummary;
}

function PreviewTopBar({
  onClose,
  deviceMode,
  onChangeDeviceMode,
  slug,
  status,
}: {
  onClose: () => void;
  deviceMode: DeviceMode;
  onChangeDeviceMode: (mode: DeviceMode) => void;
  slug: string;
  status: BlogPostStatus;
}): React.JSX.Element {
  return (
    <div className="sticky top-0 z-50 flex h-12 w-full items-center justify-between border-b border-border/80 bg-background/95 px-4 backdrop-blur-md shadow-xs">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClose}
          className="h-8 gap-1.5 text-xs font-medium"
        >
          <ArrowLeftIcon className="size-3.5" />
          <span>Back to Editor</span>
          <kbd className="hidden sm:inline-block ml-1 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
            Esc
          </kbd>
        </Button>

        <span className="text-muted-foreground/50 select-none hidden md:inline">|</span>

        <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
          <span className="flex size-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold text-foreground capitalize">Live Public Preview ({status})</span>
          <span className="font-mono text-[11px] text-muted-foreground/80 truncate max-w-xs">
            /blog/{slug || "custom-slug"}
          </span>
        </div>
      </div>

      <div className="flex items-center rounded-lg border border-border/70 bg-muted/40 p-0.5">
        <button
          type="button"
          aria-label="Desktop preview"
          onClick={() => { onChangeDeviceMode("desktop"); }}
          className={cn(
            "flex size-7 items-center justify-center rounded-md text-xs transition-colors cursor-pointer",
            deviceMode === "desktop" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <LaptopIcon className="size-3.5" />
        </button>
        <button
          type="button"
          aria-label="Tablet preview"
          onClick={() => { onChangeDeviceMode("tablet"); }}
          className={cn(
            "flex size-7 items-center justify-center rounded-md text-xs transition-colors cursor-pointer",
            deviceMode === "tablet" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <TabletIcon className="size-3.5" />
        </button>
        <button
          type="button"
          aria-label="Mobile preview"
          onClick={() => { onChangeDeviceMode("mobile"); }}
          className={cn(
            "flex size-7 items-center justify-center rounded-md text-xs transition-colors cursor-pointer",
            deviceMode === "mobile" ? "bg-background text-foreground shadow-xs font-semibold" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <SmartphoneIcon className="size-3.5" />
        </button>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-label="Close preview"
        onClick={onClose}
        className="size-8 p-0 text-muted-foreground hover:text-foreground"
      >
        <XIcon className="size-4" />
      </Button>
    </div>
  );
}

function PreviewArticleHero({
  title,
  excerpt,
  category,
  author,
  coverImage,
  readingTime,
  slug,
}: {
  title: string;
  excerpt: string;
  category: BlogCategorySummary | null;
  author: BlogAuthorSummary;
  coverImage: string | null;
  readingTime: number;
  slug: string;
}): React.JSX.Element {
  return (
    <header className="flex flex-col gap-5 border-b border-border/60 pb-8">
      <Link
        href="#"
        onClick={(e) => { e.preventDefault(); }}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground cursor-default"
      >
        <ArrowLeftIcon className="size-3.5" />
        <span>Back to All Articles</span>
      </Link>

      {category ? (
        <span
          className="self-start rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider font-mono"
          style={{
            borderColor: `${category.color ?? "#3b82f6"}40`,
            backgroundColor: `${category.color ?? "#3b82f6"}15`,
            color: category.color ?? "var(--foreground)",
          }}
        >
          {category.name}
        </span>
      ) : null}

      <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl leading-tight">
        {title.trim().length > 0 ? title : "Untitled Article"}
      </h1>

      {excerpt ? (
        <p className="text-base text-muted-foreground leading-relaxed md:text-lg">
          {excerpt}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3">
          {author.image ? (
            <div className="relative size-10 overflow-hidden rounded-full border border-border">
              <Image src={author.image} alt={author.name} fill className="object-cover" />
            </div>
          ) : (
            <div className="flex size-10 items-center justify-center rounded-full bg-foreground text-xs font-bold text-background shadow-xs">
              {author.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-foreground">
              {author.name}
            </span>
            <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
              <span>Preview Mode</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <ClockIcon className="size-3" />
                <span>{readingTime} min read</span>
              </span>
            </div>
          </div>
        </div>

        <BlogShareButtons title={title} slug={slug} />
      </div>

      {coverImage ? (
        <div className="relative mt-4 h-64 w-full overflow-hidden rounded-md border border-border/80 bg-muted/20 md:h-[420px]">
          <Image
            src={coverImage}
            alt={title}
            fill
            className="object-cover"
            priority
          />
        </div>
      ) : null}
    </header>
  );
}

function PreviewArticleBody({
  htmlWithIds,
  tocItems,
  tags,
  author,
}: {
  htmlWithIds: string;
  tocItems: ReturnType<typeof extractTableOfContents>;
  tags: string[];
  author: BlogAuthorSummary;
}): React.JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
      <div className="lg:col-span-8 flex flex-col gap-8">
        {/* eslint-disable-next-line react/no-danger -- preview renders raw blog HTML */}
        <div dangerouslySetInnerHTML={{ __html: htmlWithIds || "<p><em>No article content written yet.</em></p>" }}
          className={cn(
            "prose dark:prose-invert max-w-none text-foreground text-sm leading-relaxed",
            "[&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-4 [&_h2]:scroll-mt-24",
            "[&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mt-6 [&_h3]:mb-3 [&_h3]:scroll-mt-24",
            "[&_p]:mb-4 [&_p]:leading-relaxed",
            "[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4",
            "[&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4",
            "[&_li]:mb-1.5",
            "[&_blockquote]:border-l-2 [&_blockquote]:border-foreground/50 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:my-5",
            "[&_pre]:bg-muted/70 [&_pre]:p-4 [&_pre]:rounded-md [&_pre]:overflow-x-auto [&_pre]:my-5 [&_pre]:font-mono [&_pre]:text-xs",
            "[&_code]:bg-muted/50 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-xs [&_code]:font-mono [&_code]:text-xs",
            "[&_img]:rounded-md [&_img]:my-6 [&_img]:border [&_img]:border-border/70",
            "[&_hr]:my-8 [&_hr]:border-border/60",
            "[&_ul[data-type='taskList']]:list-none [&_ul[data-type='taskList']]:pl-0 [&_ul[data-type='taskList']]:space-y-1.5",
            "[&_li[data-type='taskItem']]:flex [&_li[data-type='taskItem']]:items-start [&_li[data-type='taskItem']]:gap-2",
            "[&_li[data-type='taskItem']>label]:mt-1 [&_li[data-type='taskItem']>label]:select-none",
            "[&_li[data-type='taskItem']>div]:flex-1",
          )}
        />

        {tags.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-4">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md border border-border/60 bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground font-mono"
              >
                #{tag}
              </span>
            ))}
          </div>
        ) : null}

        <BlogAuthorCard author={author} />
      </div>

      <aside className="hidden lg:col-span-4 lg:block sticky top-24">
        <BlogTableOfContents items={tocItems} />
      </aside>
    </div>
  );
}

export function NotionFullscreenPreview({
  isOpen,
  onClose,
  title,
  excerpt,
  content,
  coverImage,
  category,
  tags,
  readingTime,
  status,
  slug,
  author,
}: NotionFullscreenPreviewProps): React.JSX.Element | null {
  const [deviceMode, setDeviceMode] = useState<DeviceMode>("desktop");

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  const htmlWithIds = useMemo(() => injectHeadingIds(content), [content]);
  const tocItems = useMemo(() => extractTableOfContents(htmlWithIds), [htmlWithIds]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-muted/20 backdrop-blur-md overflow-hidden animate-in fade-in-0 duration-150">
      <PreviewTopBar
        onClose={onClose}
        deviceMode={deviceMode}
        onChangeDeviceMode={setDeviceMode}
        slug={slug}
        status={status}
      />

      <div className="flex-1 overflow-y-auto bg-muted/30 p-0 sm:p-4 md:p-6 flex justify-center">
        <div
          className={cn(
            "min-h-screen bg-background transition-all duration-300 w-full",
            deviceMode === "desktop" && "w-full shadow-none",
            deviceMode === "tablet" && "max-w-3xl rounded-2xl border border-border/80 shadow-2xl my-4 overflow-hidden",
            deviceMode === "mobile" && "max-w-sm rounded-3xl border-2 border-border/90 shadow-2xl my-4 overflow-hidden",
          )}
        >
          <Header
            user={{
              name: author.name,
              email: `${author.username ?? "user"}@example.com`,
              image: author.image ?? undefined,
            }}
          />

          <article className="min-h-screen bg-background py-8 px-4 md:px-8">
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-10">
              <PreviewArticleHero
                title={title}
                excerpt={excerpt}
                category={category}
                author={author}
                coverImage={coverImage}
                readingTime={readingTime}
                slug={slug}
              />

              <PreviewArticleBody
                htmlWithIds={htmlWithIds}
                tocItems={tocItems}
                tags={tags}
                author={author}
              />
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
