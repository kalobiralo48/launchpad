"use client";

import { FileTextIcon, FolderIcon, Link2Icon, PlusIcon, TagIcon, XIcon } from "lucide-react";
import React from "react";

import type { BlogCategorySummary } from "../../types/blog";
import { slugify } from "../../utils/slugify";

export interface NotionPropertiesTableProps {
  slug: string;
  onChangeSlug: (slug: string) => void;
  categoryId: string;
  categories: BlogCategorySummary[];
  onChangeCategory: (id: string) => void;
  onOpenCategoryModal: () => void;
  tags: string[];
  tagInput: string;
  onChangeTagInput: (val: string) => void;
  onAddTag: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onRemoveTag: (tag: string) => void;
  excerpt: string;
  onChangeExcerpt: (excerpt: string) => void;
}

function SlugPropertyRow({
  slug,
  onChangeSlug,
}: {
  slug: string;
  onChangeSlug: (s: string) => void;
}): React.JSX.Element {
  return (
    <div className="group flex flex-col sm:flex-row sm:items-center py-1.5 text-xs">
      <div className="flex w-32 items-center gap-2 text-muted-foreground shrink-0 select-none">
        <Link2Icon className="size-3.5" />
        <span>Slug</span>
      </div>
      <div className="flex-1 flex items-center gap-1">
        <span className="text-muted-foreground/50 select-none">/blog/</span>
        <input
          type="text"
          value={slug}
          placeholder="custom-slug"
          aria-label="URL slug"
          onChange={(e) => { onChangeSlug(slugify(e.target.value)); }}
          className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground/30 outline-none hover:bg-muted/30 focus:bg-muted/40 px-1.5 py-0.5 rounded transition-colors"
        />
      </div>
    </div>
  );
}

function CategoryPropertyRow({
  categoryId,
  categories,
  onChangeCategory,
  onOpenCategoryModal,
}: {
  categoryId: string;
  categories: BlogCategorySummary[];
  onChangeCategory: (id: string) => void;
  onOpenCategoryModal: () => void;
}): React.JSX.Element {
  return (
    <div className="group flex flex-col sm:flex-row sm:items-center py-1.5 text-xs">
      <div className="flex w-32 items-center gap-2 text-muted-foreground shrink-0 select-none">
        <FolderIcon className="size-3.5" />
        <span>Category</span>
      </div>
      <div className="flex-1 flex items-center gap-2">
        <select
          value={categoryId}
          aria-label="Article category"
          onChange={(e) => { onChangeCategory(e.target.value); }}
          className="bg-transparent text-foreground outline-none hover:bg-muted/30 focus:bg-muted/40 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
        >
          <option value="" className="bg-background text-foreground">Select category...</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id} className="bg-background text-foreground">
              {cat.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={onOpenCategoryModal}
          className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <PlusIcon className="size-3" />
          <span>New Category</span>
        </button>
      </div>
    </div>
  );
}

function TagsPropertyRow({
  tags,
  tagInput,
  onChangeTagInput,
  onAddTag,
  onRemoveTag,
}: {
  tags: string[];
  tagInput: string;
  onChangeTagInput: (v: string) => void;
  onAddTag: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onRemoveTag: (t: string) => void;
}): React.JSX.Element {
  return (
    <div className="group flex flex-col sm:flex-row sm:items-start py-1.5 text-xs">
      <div className="flex w-32 items-center gap-2 pt-1 text-muted-foreground shrink-0 select-none">
        <TagIcon className="size-3.5" />
        <span>Tags</span>
      </div>
      <div className="flex-1 flex flex-wrap items-center gap-1.5">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded bg-muted/60 px-2 py-0.5 text-xs text-foreground font-medium"
          >
            #{tag}
            <button
              type="button"
              aria-label={`Remove tag ${tag}`}
              onClick={() => { onRemoveTag(tag); }}
              className="hover:text-destructive cursor-pointer"
            >
              <XIcon className="size-3" />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={tagInput}
          placeholder={tags.length === 0 ? "e.g. nextjs, typescript (Enter or comma)" : "Add tag..."}
          aria-label="Add tag"
          onChange={(e) => { onChangeTagInput(e.target.value); }}
          onKeyDown={onAddTag}
          className="flex-1 min-w-[120px] bg-transparent text-foreground placeholder:text-muted-foreground/30 outline-none hover:bg-muted/30 focus:bg-muted/40 px-1.5 py-0.5 rounded transition-colors"
        />
      </div>
    </div>
  );
}

function ExcerptPropertyRow({
  excerpt,
  onChangeExcerpt,
}: {
  excerpt: string;
  onChangeExcerpt: (e: string) => void;
}): React.JSX.Element {
  return (
    <div className="group flex flex-col sm:flex-row sm:items-start py-1.5 text-xs">
      <div className="flex w-32 items-center gap-2 pt-1 text-muted-foreground shrink-0 select-none">
        <FileTextIcon className="size-3.5" />
        <span>Excerpt</span>
      </div>
      <div className="flex-1">
        <textarea
          rows={2}
          value={excerpt}
          aria-label="Article excerpt"
          placeholder="Brief 1-2 sentence hook explaining what readers will learn from this article."
          onChange={(e) => { onChangeExcerpt(e.target.value); }}
          className="w-full resize-none bg-transparent text-foreground placeholder:text-muted-foreground/30 outline-none hover:bg-muted/30 focus:bg-muted/40 p-1.5 rounded transition-colors leading-relaxed"
        />
      </div>
    </div>
  );
}

export function NotionPropertiesTable({
  slug,
  onChangeSlug,
  categoryId,
  categories,
  onChangeCategory,
  onOpenCategoryModal,
  tags,
  tagInput,
  onChangeTagInput,
  onAddTag,
  onRemoveTag,
  excerpt,
  onChangeExcerpt,
}: NotionPropertiesTableProps): React.JSX.Element {
  return (
    <div className="py-2 mb-4 space-y-0.5 border-b border-border/40 pb-4">
      <SlugPropertyRow slug={slug} onChangeSlug={onChangeSlug} />
      <CategoryPropertyRow
        categoryId={categoryId}
        categories={categories}
        onChangeCategory={onChangeCategory}
        onOpenCategoryModal={onOpenCategoryModal}
      />
      <TagsPropertyRow
        tags={tags}
        tagInput={tagInput}
        onChangeTagInput={onChangeTagInput}
        onAddTag={onAddTag}
        onRemoveTag={onRemoveTag}
      />
      <ExcerptPropertyRow excerpt={excerpt} onChangeExcerpt={onChangeExcerpt} />
    </div>
  );
}
