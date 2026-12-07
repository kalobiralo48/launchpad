"use client";

import { ChevronDownIcon, ChevronRightIcon, GlobeIcon } from "lucide-react";
import Image from "next/image";
import React from "react";

import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { cn } from "@/shared/lib/utils";

export interface NotionSeoInspectorProps {
  isOpen: boolean;
  onToggle: () => void;
  slug: string;
  defaultTitle: string;
  defaultExcerpt: string;
  coverImage: string | null;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  onChangeMetaTitle: (val: string) => void;
  onChangeMetaDescription: (val: string) => void;
  onChangeCanonicalUrl: (val: string) => void;
}

function GoogleSearchPreview({
  slug,
  title,
  description,
}: {
  slug: string;
  title: string;
  description: string;
}): React.JSX.Element {
  return (
    <div className="space-y-2 rounded-lg border border-border/60 bg-card p-3 shadow-2xs">
      <span className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
        Google Search Result Preview
      </span>
      <div className="space-y-1">
        <span className="block text-[11px] text-muted-foreground font-mono truncate">
          example.com/blog/{slug || "custom-slug"}
        </span>
        <span className="block text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer truncate">
          {title}
        </span>
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}

function OpenGraphCardPreview({
  coverImage,
  title,
  description,
}: {
  coverImage: string | null;
  title: string;
  description: string;
}): React.JSX.Element {
  return (
    <div className="space-y-2 rounded-lg border border-border/60 bg-card p-3 shadow-2xs">
      <span className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
        Social Sharing Card (OpenGraph)
      </span>
      <div className="rounded-md border border-border/50 overflow-hidden bg-background">
        {coverImage ? (
          <div className="relative h-28 w-full bg-muted">
            <Image src={coverImage} alt="Social preview" fill className="object-cover" />
          </div>
        ) : (
          <div className="flex h-20 items-center justify-center bg-muted/40 text-[11px] text-muted-foreground">
            No cover image set
          </div>
        )}
        <div className="p-2.5 space-y-0.5">
          <span className="block text-[10px] font-mono uppercase text-muted-foreground">
            example.com
          </span>
          <span className="block text-xs font-semibold text-foreground truncate">
            {title}
          </span>
          <p className="text-[11px] text-muted-foreground line-clamp-1">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

export function NotionSeoInspector({
  isOpen,
  onToggle,
  slug,
  defaultTitle,
  defaultExcerpt,
  coverImage,
  metaTitle,
  metaDescription,
  canonicalUrl,
  onChangeMetaTitle,
  onChangeMetaDescription,
  onChangeCanonicalUrl,
}: NotionSeoInspectorProps): React.JSX.Element {
  const activeTitle = metaTitle.trim().length > 0 ? metaTitle : (defaultTitle || "Article Title");
  const activeDescription = metaDescription.trim().length > 0 ? metaDescription : (defaultExcerpt || "Article description preview for search engines and social cards...");

  return (
    <div className="rounded-xl border border-border/60 bg-muted/10 overflow-hidden my-4 transition-all">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between p-3.5 text-left text-xs hover:bg-muted/30 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          {isOpen ? <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" /> : <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground" />}
          <GlobeIcon className="size-4 shrink-0 text-primary" />
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 truncate">
            <span className="font-semibold text-foreground">SEO & Social Sharing Inspector</span>
            <span className="text-muted-foreground truncate hidden sm:inline">
              Real-time Google search snippet and OpenGraph preview
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground shrink-0 pl-2">
          <span>{metaTitle.length}/70</span>
          <span>·</span>
          <span>{metaDescription.length}/160</span>
        </div>
      </button>

      {isOpen ? (
        <div className="border-t border-border/50 p-4 space-y-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <GoogleSearchPreview slug={slug} title={activeTitle} description={activeDescription} />
            <OpenGraphCardPreview coverImage={coverImage} title={activeTitle} description={activeDescription} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2 border-t border-border/40">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <Label htmlFor="seo-meta-title">Custom Meta Title</Label>
                <span className={cn("text-[10px] font-mono", metaTitle.length > 70 ? "text-destructive" : "text-muted-foreground")}>
                  {metaTitle.length}/70
                </span>
              </div>
              <Input
                id="seo-meta-title"
                value={metaTitle}
                onChange={(e) => { onChangeMetaTitle(e.target.value); }}
                placeholder="Defaults to article title"
                maxLength={90}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="seo-canonical-url">Canonical URL (optional)</Label>
              <Input
                id="seo-canonical-url"
                value={canonicalUrl}
                onChange={(e) => { onChangeCanonicalUrl(e.target.value); }}
                placeholder="https://example.com/original-article"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex justify-between items-center text-xs">
                <Label htmlFor="seo-meta-description">Custom Meta Description</Label>
                <span className={cn("text-[10px] font-mono", metaDescription.length > 160 ? "text-destructive" : "text-muted-foreground")}>
                  {metaDescription.length}/160
                </span>
              </div>
              <textarea
                id="seo-meta-description"
                aria-label="Custom Meta Description"
                rows={2}
                value={metaDescription}
                onChange={(e) => { onChangeMetaDescription(e.target.value); }}
                placeholder="Defaults to article excerpt"
                maxLength={200}
                className="w-full resize-none rounded-md border border-input bg-transparent p-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
