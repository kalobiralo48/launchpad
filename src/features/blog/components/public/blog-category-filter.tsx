"use client";

import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useState, type JSX } from "react";

import { cn } from "@/shared/lib/utils";

import type { BlogCategoryWithCount } from "../../types/blog";

interface BlogCategoryFilterProps {
  categories: BlogCategoryWithCount[];
  totalPosts: number;
}

export function BlogCategoryFilter({
  categories,
  totalPosts,
}: BlogCategoryFilterProps): JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") ?? "";
  const currentSearch = searchParams.get("search") ?? "";
  const [searchDraft, setSearchDraft] = useState<{
    urlSearch: string;
    value: string;
  } | null>(null);

  const searchValue =
    searchDraft?.urlSearch === currentSearch
      ? searchDraft.value
      : currentSearch;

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
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-border/60 pb-5">
      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        <Link
          href="/blog"
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
            !currentCategory
              ? "border-primary bg-primary text-primary-foreground shadow-xs"
              : "border-border/70 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
          )}
        >
          <span>All Topics</span>
          <span className="font-mono text-[10px] opacity-70">({totalPosts})</span>
        </Link>

        {categories.map((cat) => {
          const isSelected = currentCategory === cat.slug;
          return (
            <Link
              key={cat.id}
              href={`/blog?category=${cat.slug}`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                isSelected
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border/70 bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              <span>{cat.name}</span>
              <span className="font-mono text-[10px] opacity-70">({cat.postCount})</span>
            </Link>
          );
        })}
      </div>

      {/* Search Input */}
      <div className="relative w-full md:w-64">
        <SearchIcon className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          aria-label="Search articles"
          placeholder="Search articles..."
          value={searchValue}
          onChange={handleSearchChange}
          className="h-9 w-full rounded-full border border-border/70 bg-background pl-8.5 pr-3.5 text-xs text-foreground outline-none focus:border-primary"
        />
      </div>
    </div>
  );
}
