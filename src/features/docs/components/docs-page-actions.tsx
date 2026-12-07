"use client";

import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, CopyIcon } from "lucide-react";
import Link from "next/link";
import { useState, type JSX } from "react";

import type { DocSummary } from "../types/docs";

export function DocsCopyMarkdownButton({ rawMarkdown }: { rawMarkdown: string }): JSX.Element {
  const [copied, setCopied] = useState(false);

  const handleCopy = (): void => {
    void navigator.clipboard.writeText(rawMarkdown).then(() => {
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    });
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border/80 bg-card px-3 text-xs font-medium text-muted-foreground shadow-xs transition-colors hover:border-foreground/30 hover:text-foreground cursor-pointer"
    >
      {copied ? (
        <>
          <CheckIcon className="size-3.5 text-emerald-500" />
          <span className="text-emerald-600 dark:text-emerald-400">Copied MD</span>
        </>
      ) : (
        <>
          <CopyIcon className="size-3.5" />
          <span>Copy Markdown</span>
        </>
      )}
    </button>
  );
}

export function DocsPrevNext({
  prev,
  next,
}: {
  prev: DocSummary | null;
  next: DocSummary | null;
}): JSX.Element | null {
  if (!prev && !next) {
    return null;
  }

  return (
    <nav
      aria-label="Pagination"
      className="mt-12 grid gap-4 border-t border-border/70 pt-6 sm:grid-cols-2"
    >
      {prev ? (
        <Link
          href={`/docs/${prev.slug}`}
          className="group flex flex-col gap-1 rounded-xl border border-border/70 bg-card p-4 transition-colors hover:border-primary/40 hover:bg-muted/20"
        >
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <ArrowLeftIcon className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
            Previous
          </span>
          <span className="text-sm font-semibold text-foreground">{prev.title}</span>
        </Link>
      ) : (
        <div />
      )}

      {next ? (
        <Link
          href={`/docs/${next.slug}`}
          className="group flex flex-col items-end gap-1 rounded-xl border border-border/70 bg-card p-4 text-right transition-colors hover:border-primary/40 hover:bg-muted/20"
        >
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            Next
            <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
          <span className="text-sm font-semibold text-foreground">{next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}

