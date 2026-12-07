import Image from "next/image";
import React, { type JSX } from "react";

import type { BlogAuthorSummary } from "../../types/blog";

export function BlogAuthorCard({
  author,
}: {
  author: BlogAuthorSummary;
}): JSX.Element {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-5 shadow-xs sm:flex-row sm:items-center sm:gap-4">
      {author.image ? (
        <div className="relative size-12 shrink-0 overflow-hidden rounded-full border border-border">
          <Image
            src={author.image}
            alt={author.name}
            fill
            className="object-cover"
          />
        </div>
      ) : (
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground shadow-xs">
          {author.name.charAt(0).toUpperCase()}
        </div>
      )}

      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">
            Written by {author.name}
          </span>
          <span className="font-mono text-[11px] text-muted-foreground">
            @{author.username ?? "author"}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
          Technical author and core contributor specializing in scalable TypeScript systems, distributed data engines, and modern frontend architecture.
        </p>
      </div>
    </div>
  );
}
