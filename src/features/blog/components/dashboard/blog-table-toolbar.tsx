"use client";

import { PlusIcon, SearchIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useState, type JSX } from "react";

import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";

import type { BlogPostStatus } from "../../types/blog";

const STATUS_FILTERS: { id: BlogPostStatus | "all"; label: string }[] = [
  { id: "all", label: "All Posts" },
  { id: "published", label: "Published" },
  { id: "draft", label: "Drafts" },
  { id: "scheduled", label: "Scheduled" },
];

export function BlogTableToolbar(): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentStatus = searchParams.get("status") ?? "all";
  const currentSearch = searchParams.get("search") ?? "";
  const [searchDraft, setSearchDraft] = useState<{
    urlSearch: string;
    value: string;
  } | null>(null);

  const searchValue =
    searchDraft?.urlSearch === currentSearch
      ? searchDraft.value
      : currentSearch;

  const handleStatusChange = (status: BlogPostStatus | "all") => {
    const params = new URLSearchParams(searchParams.toString());
    if (status === "all") {
      params.delete("status");
    } else {
      params.set("status", status);
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const trimmed = val.trim();
    setSearchDraft({ urlSearch: trimmed, value: val });
    const params = new URLSearchParams(searchParams.toString());
    if (trimmed) {
      params.set("search", trimmed);
    } else {
      params.delete("search");
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-full border border-border/60 bg-muted/30 p-1">
        {STATUS_FILTERS.map((tab) => {
          const isActive = currentStatus === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                handleStatusChange(tab.id);
              }}
              className={cn(
                "rounded-full px-3.5 py-1 text-xs font-medium transition-colors",
                isActive
                  ? "bg-card text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Search & New Article */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 sm:w-60">
          <SearchIcon className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search posts..."
            value={searchValue}
            onChange={handleSearchChange}
            className="h-8.5 w-full rounded-full border border-border/70 bg-background pl-8 pr-3 text-xs text-foreground outline-none focus:border-primary"
          />
        </div>

        <Link href="/dashboard/blogs/new">
          <Button size="sm" className="rounded-full bg-primary px-4 text-primary-foreground hover:bg-primary/90">
            <PlusIcon className="size-3.5" />
            <span>New Article</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
