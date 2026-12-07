"use client";

import { AlignLeftIcon } from "lucide-react";
import React, { useEffect, useState, type JSX } from "react";

import { cn } from "@/shared/lib/utils";

import type { TableOfContentsItem } from "../../types/blog";

export function BlogTableOfContents({
  items,
}: {
  items: TableOfContentsItem[];
}): JSX.Element | null {
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    if (items.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      {
        rootMargin: "0px 0px -70% 0px",
        threshold: 0.1,
      },
    );

    for (const item of items) {
      const el = document.getElementById(item.id);
      if (el) {
        observer.observe(el);
      }
    }

    return () => {
      observer.disconnect();
    };
  }, [items]);

  if (items.length === 0) {
    return null;
  }

  const handleScrollToHeading = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const topOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - topOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
      setActiveId(id);
    }
  };

  return (
    <nav className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-4 shadow-xs">
      <div className="flex items-center gap-2 border-b border-border/50 pb-2.5">
        <AlignLeftIcon className="size-3.5 text-muted-foreground" />
        <span className="text-xs font-semibold text-foreground uppercase tracking-wider font-mono">
          Table of Contents
        </span>
      </div>

      <ul className="flex flex-col gap-1.5 text-xs">
        {items.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li
              key={item.id}
              className={cn(
                "transition-colors",
                item.level === 3 && "pl-3 text-[11px]",
              )}
            >
              <button
                type="button"
                onClick={() => {
                  handleScrollToHeading(item.id);
                }}
                className={cn(
                  "block text-left transition-colors hover:text-foreground",
                  isActive
                    ? "font-semibold text-foreground border-l-2 border-foreground pl-2"
                    : "text-muted-foreground",
                )}
              >
                {item.text}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
