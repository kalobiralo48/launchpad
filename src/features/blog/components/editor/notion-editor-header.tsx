"use client";

import {
  ArrowLeftIcon,
  EyeIcon,
  Loader2Icon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SaveIcon,
  SendIcon,
  StarIcon,
  Trash2Icon,
} from "lucide-react";
import Link from "next/link";
import React from "react";

import { useSidebar } from "@/shared/components/layouts/dashboard";
import { Button } from "@/shared/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { cn } from "@/shared/lib/utils";

import type { BlogPostStatus } from "../../types/blog";

export interface NotionEditorHeaderProps {
  title: string;
  mode: "create" | "edit";
  status: BlogPostStatus;
  featured: boolean;
  readingTime: number;
  isSubmitting: boolean;
  isDeleting: boolean;
  onChangeStatus: (status: BlogPostStatus) => void;
  onToggleFeatured: () => void;
  onOpenPreview: () => void;
  onSaveDraft: () => void;
  onPublish: () => void;
  onDelete?: () => void;
}

function StatusSelect({
  status,
  onChange,
}: {
  status: BlogPostStatus;
  onChange: (s: BlogPostStatus) => void;
}): React.JSX.Element {
  return (
    <select
      aria-label="Publication status"
      value={status}
      onChange={(e) => {
        const val = e.target.value;
        if (val === "draft" || val === "published" || val === "scheduled") {
          onChange(val);
        }
      }}
      className="h-8 rounded-md border border-border/80 bg-background px-2.5 text-xs font-medium text-foreground outline-none transition-colors hover:border-foreground/50 focus:border-foreground cursor-pointer"
    >
      <option value="draft">Draft</option>
      <option value="published">Published</option>
      <option value="scheduled">Scheduled</option>
    </select>
  );
}

function SaveButtons({
  mode,
  status,
  isSubmitting,
  isDeleting,
  onSaveDraft,
  onPublish,
  onDelete,
}: {
  mode: "create" | "edit";
  status: BlogPostStatus;
  isSubmitting: boolean;
  isDeleting: boolean;
  onSaveDraft: () => void;
  onPublish: () => void;
  onDelete?: () => void;
}): React.JSX.Element {
  return (
    <div className="flex items-center gap-1.5">
      {mode === "edit" && onDelete ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onDelete}
          disabled={isDeleting}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 px-2.5"
        >
          {isDeleting ? <Loader2Icon className="size-3.5 animate-spin" /> : <Trash2Icon className="size-3.5" />}
          <span className="hidden sm:inline">Delete</span>
        </Button>
      ) : null}

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onSaveDraft}
        disabled={isSubmitting}
        className="h-8 gap-1.5 rounded-full px-3 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <SaveIcon className="size-3.5" />
        <span className="hidden sm:inline">Save Draft</span>
      </Button>

      <Button
        type="button"
        size="sm"
        onClick={onPublish}
        disabled={isSubmitting}
        className="h-8 gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-xs hover:bg-primary/90"
      >
        {isSubmitting ? (
          <Loader2Icon className="size-3.5 animate-spin" />
        ) : (
          <SendIcon className="size-3.5" />
        )}
        <span>{status === "published" ? "Save Post" : "Publish"}</span>
      </Button>
    </div>
  );
}

export function NotionEditorHeader({
  title,
  mode,
  status,
  featured,
  readingTime,
  isSubmitting,
  isDeleting,
  onChangeStatus,
  onToggleFeatured,
  onOpenPreview,
  onSaveDraft,
  onPublish,
  onDelete,
}: NotionEditorHeaderProps): React.JSX.Element {
  const { isCollapsed, toggleCollapse } = useSidebar();

  return (
    <header className="sticky top-0 z-30 flex h-12 w-full items-center justify-between border-b border-border/60 bg-background/90 px-3 md:px-6 backdrop-blur-md">
      <div className="flex items-center gap-2 overflow-hidden text-xs">
        <Tooltip>
          <TooltipTrigger
            type="button"
            onClick={toggleCollapse}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          >
            {isCollapsed ? <PanelLeftOpenIcon className="size-4" /> : <PanelLeftCloseIcon className="size-4" />}
          </TooltipTrigger>
          <TooltipContent side="bottom">
            {isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          </TooltipContent>
        </Tooltip>

        <Link
          href="/dashboard/blogs"
          aria-label="Back to blogs"
          className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <ArrowLeftIcon className="size-4" />
        </Link>

        <span className="text-muted-foreground/60 select-none">/</span>

        <Link
          href="/dashboard/blogs"
          className="text-muted-foreground hover:text-foreground transition-colors font-medium select-none truncate"
        >
          Blog CMS
        </Link>

        <span className="text-muted-foreground/60 select-none">/</span>

        <span className="font-semibold text-foreground truncate max-w-[140px] sm:max-w-[220px]">
          {title.trim().length > 0 ? title : "Untitled Article..."}
        </span>

        <span className="text-muted-foreground/60 select-none">·</span>

        <span className="text-muted-foreground whitespace-nowrap hidden sm:inline">
          {readingTime} min read
        </span>
      </div>

      <div className="flex items-center gap-1.5 md:gap-2">
        <StatusSelect status={status} onChange={onChangeStatus} />

        <Tooltip>
          <TooltipTrigger
            type="button"
            onClick={onToggleFeatured}
            aria-label={featured ? "Unmark featured" : "Mark as featured"}
            className={cn(
              "flex size-8 items-center justify-center rounded-md transition-colors cursor-pointer",
              featured
                ? "text-amber-500 bg-amber-500/10 hover:bg-amber-500/20"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <StarIcon className={cn("size-4", featured && "fill-amber-500")} />
          </TooltipTrigger>
          <TooltipContent side="bottom">
            {featured ? "Featured article (promoted)" : "Mark as featured article"}
          </TooltipContent>
        </Tooltip>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onOpenPreview}
          className="h-8 gap-1.5 px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <EyeIcon className="size-3.5" />
          <span className="hidden md:inline">Preview</span>
        </Button>

        <SaveButtons
          mode={mode}
          status={status}
          isSubmitting={isSubmitting}
          isDeleting={isDeleting}
          onSaveDraft={onSaveDraft}
          onPublish={onPublish}
          onDelete={onDelete}
        />
      </div>
    </header>
  );
}
