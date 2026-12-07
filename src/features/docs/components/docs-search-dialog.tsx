"use client";

import { FileTextIcon, SearchIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type JSX } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";

import type { DocSearchItem } from "../types/docs";

interface DocsSearchDialogProps {
  items: DocSearchItem[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function filterSearchItems(items: DocSearchItem[], query: string): DocSearchItem[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return items.slice(0, 8);
  }

  return items
    .filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.sectionTitle.toLowerCase().includes(q) ||
        item.headings.some((h) => h.toLowerCase().includes(q)) ||
        item.excerpt.toLowerCase().includes(q),
    )
    .slice(0, 10);
}

export function DocsSearchDialog({
  items,
  open,
  onOpenChange,
}: DocsSearchDialogProps): JSX.Element {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => {
      window.clearTimeout(timer);
    };
  }, [open]);

  const results = useMemo(() => filterSearchItems(items, query), [items, query]);

  const handleSelect = (slug: string): void => {
    onOpenChange(false);
    setQuery("");
    router.push(`/docs/${slug}`);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setQuery("");
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogHeader className="sr-only">
          <DialogTitle>Search Documentation</DialogTitle>
          <DialogDescription>Jump to any Launchpad documentation page.</DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2.5 border-b border-border/70 px-4 py-3">
          <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); }}
            placeholder="Search guides, features, environment vars, rules..."
            aria-label="Search documentation"
            className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              No matching documentation pages found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => { handleSelect(item.slug); }}
                  className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-muted/70 cursor-pointer"
                >
                  <FileTextIcon className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">
                        {item.title}
                      </span>
                      <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                        {item.sectionTitle}
                      </span>
                    </div>
                    {item.description ? (
                      <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
