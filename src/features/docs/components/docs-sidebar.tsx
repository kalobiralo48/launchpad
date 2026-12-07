"use client";

import { ChevronDownIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type JSX } from "react";

import { cn } from "@/shared/lib/utils";

import type { DocNavGroup, DocSearchItem } from "../types/docs";

import { DocsSearchDialog } from "./docs-search-dialog";

interface DocsSidebarProps {
  groups: DocNavGroup[];
  activeSlug?: string;
  searchItems: DocSearchItem[];
}

function SidebarNavGroups({
  groups,
  activeSlug,
  onNavigate,
}: {
  groups: DocNavGroup[];
  activeSlug: string;
  onNavigate?: () => void;
}): JSX.Element {
  return (
    <nav aria-label="Documentation navigation" className="space-y-6">
      {groups.map((group) => (
        <div key={group.id} className="space-y-1.5">
          <h3 className="px-2.5 text-[11px] font-medium font-secondary uppercase tracking-wider text-muted-foreground/60">
            {group.title}
          </h3>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const isActive = item.slug === activeSlug;
              return (
                <li key={item.slug}>
                  <Link
                    href={`/docs/${item.slug}`}
                    onClick={onNavigate}
                    className={cn(
                      "flex font-sans items-center justify-between rounded-lg px-2.5 py-1.5 text-sm transition-colors",
                      isActive
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                    )}
                  >
                    <span className="truncate">{item.title}</span>
                    {item.badge ? (
                      <span className="ml-2 shrink-0 rounded-full border border-primary/25 bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function DocsSidebar({
  groups,
  activeSlug,
  searchItems,
}: DocsSidebarProps): JSX.Element {
  const pathname = usePathname();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const resolvedSlug =
    activeSlug ??
    (pathname === "/docs" || pathname === "/docs/"
      ? "getting-started/introduction"
      : pathname.replace(/^\/docs\//, ""));

  return (
    <>
      {/* Mobile Controls */}
      <div className="mb-6 flex items-center gap-2 lg:hidden">
        <button
          type="button"
          onClick={() => { setIsMobileMenuOpen((prev) => !prev); }}
          className="inline-flex flex-1 items-center justify-between rounded-xl border border-border/80 bg-card px-3.5 py-2.5 text-xs font-medium text-foreground shadow-xs cursor-pointer"
        >
          <span>Browse Docs Menu</span>
          <ChevronDownIcon
            className={cn("size-4 transition-transform", isMobileMenuOpen && "rotate-180")}
          />
        </button>

        <button
          type="button"
          aria-label="Search docs"
          onClick={() => { setIsSearchOpen(true); }}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border/80 bg-card px-3.5 text-xs font-medium text-muted-foreground shadow-xs hover:text-foreground cursor-pointer"
        >
          <SearchIcon className="size-3.5" />
          <span>Search</span>
        </button>
      </div>

      {isMobileMenuOpen ? (
        <div className="mb-6 rounded-xl border border-border/80 bg-card p-4 shadow-xs lg:hidden">
          <SidebarNavGroups
            groups={groups}
            activeSlug={resolvedSlug}
            onNavigate={() => { setIsMobileMenuOpen(false); }}
          />
        </div>
      ) : null}

      {/* Desktop Sticky Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] space-y-5 overflow-y-auto pr-3">
          <button
            type="button"
            onClick={() => { setIsSearchOpen(true); }}
            className="flex w-full items-center justify-between rounded-xl border border-border/80 bg-card px-3 py-2 text-xs text-muted-foreground shadow-xs transition-colors hover:border-foreground/30 hover:text-foreground cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <SearchIcon className="size-3.5" />
              <span>Search docs...</span>
            </span>
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">
              Ctrl K
            </kbd>
          </button>

          <SidebarNavGroups groups={groups} activeSlug={resolvedSlug} />
        </div>
      </aside>

      <DocsSearchDialog
        items={searchItems}
        open={isSearchOpen}
        onOpenChange={setIsSearchOpen}
      />
    </>
  );
}

