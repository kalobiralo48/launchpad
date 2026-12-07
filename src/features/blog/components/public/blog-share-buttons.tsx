"use client";

import { CheckIcon, CopyIcon, Share2Icon } from "lucide-react";
import React, { useState, useSyncExternalStore, type JSX } from "react";

import { env } from "@/shared/lib/env";

const subscribeNoop = (): (() => void) => () => {};

function useShareUrl(slug: string): string {
  const baseUrl = (env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const fallbackUrl = `${baseUrl}/blog/${slug}`;

  return useSyncExternalStore(
    subscribeNoop,
    () => window.location.href,
    () => fallbackUrl,
  );
}

export function BlogShareButtons({
  title,
  slug,
}: {
  title: string;
  slug: string;
}): JSX.Element {
  const [copied, setCopied] = useState(false);
  const currentUrl = useShareUrl(slug);

  const handleCopy = (): void => {
    void navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(currentUrl)}`;
  const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`;

  return (
    <div className="flex items-center gap-2">
      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Share2Icon className="size-3.5" />
        <span>Share:</span>
      </span>

      <a
        href={twitterUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on X (Twitter)"
        className="flex size-7 items-center justify-center rounded-xs border border-border/70 text-xs font-mono text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
      >
        𝕏
      </a>

      <a
        href={linkedInUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on LinkedIn"
        className="flex size-7 items-center justify-center rounded-xs border border-border/70 text-[11px] font-bold text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
      >
        in
      </a>

      <button
        type="button"
        aria-label="Copy article link"
        onClick={handleCopy}
        className="flex size-7 items-center justify-center rounded-xs border border-border/70 text-muted-foreground transition-colors hover:border-foreground hover:text-foreground"
      >
        {copied ? (
          <CheckIcon className="size-3.5 text-emerald-500" />
        ) : (
          <CopyIcon className="size-3.5" />
        )}
      </button>
    </div>
  );
}
