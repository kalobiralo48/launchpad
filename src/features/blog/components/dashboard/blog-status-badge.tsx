import React, { type JSX } from "react";

import { cn } from "@/shared/lib/utils";

import type { BlogPostStatus } from "../../types/blog";

const STATUS_CONFIG: Record<
  BlogPostStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  published: {
    label: "Published",
    badgeClass: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    dotClass: "bg-emerald-500",
  },
  draft: {
    label: "Draft",
    badgeClass: "bg-muted text-muted-foreground border-border/60",
    dotClass: "bg-muted-foreground",
  },
  scheduled: {
    label: "Scheduled",
    badgeClass: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    dotClass: "bg-amber-500",
  },
};

export function BlogStatusBadge({
  status,
  className,
}: {
  status: BlogPostStatus;
  className?: string;
}): JSX.Element {
  const cfg = STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium tracking-wide uppercase font-mono",
        cfg.badgeClass,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", cfg.dotClass)} />
      <span>{cfg.label}</span>
    </span>
  );
}
