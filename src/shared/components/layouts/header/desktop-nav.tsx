"use client";

import {
  ChevronDownIcon,
  DatabaseIcon,
  ExternalLinkIcon,
  LayersIcon,
  MailIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "lucide-react";
import Link from "next/link";
import React, { type JSX } from "react";

import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/shared/lib/utils";

import type { NavItem, NavItemDropdownItem } from "../../../types/header";

interface DesktopNavProps {
  items: NavItem[];
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  ShieldCheck: ShieldCheckIcon,
  Database: DatabaseIcon,
  Layers: LayersIcon,
  Mail: MailIcon,
};

function DropdownItemCard({
  item,
}: {
  item: NavItemDropdownItem;
}): JSX.Element {
  const IconComponent = item.icon ? iconMap[item.icon] ?? SparklesIcon : SparklesIcon;

  return (
    <Link
      href={item.href}
      target={item.isExternal ? "_blank" : undefined}
      rel={item.isExternal ? "noopener noreferrer" : undefined}
      className="group/item flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/60 bg-card text-foreground shadow-2xs transition-colors group-hover/item:border-primary/40 group-hover/item:text-primary">
        <IconComponent className="size-4" />
      </div>

      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-medium text-foreground">
            {item.title}
          </span>
          {item.badge ? (
            <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
              {item.badge}
            </Badge>
          ) : null}
          {item.isExternal ? (
            <ExternalLinkIcon className="size-3 text-muted-foreground" />
          ) : null}
        </div>
        {item.description ? (
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {item.description}
          </p>
        ) : null}
      </div>
    </Link>
  );
}

export function DesktopNav({
  items,
}: DesktopNavProps): JSX.Element {
  const linkColorClass =
    "text-muted-foreground hover:bg-muted/50 hover:text-foreground group-hover:text-foreground";

  return (
    <nav className="hidden items-center justify-center gap-1 md:flex" aria-label="Main Navigation">
      {items.map((item) => {
        const hasDropdown = Boolean(item.items && item.items.length > 0);

        if (hasDropdown) {
          return (
            <div key={item.title} className="group relative">
              <button
                type="button"
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  linkColorClass,
                )}
                aria-haspopup="true"
              >
                <span>{item.title}</span>
                <ChevronDownIcon className="size-3.5 transition-transform duration-200 group-hover:rotate-180" />
              </button>

              <div className="invisible absolute top-full left-1/2 z-50 w-80 -translate-x-1/2 pt-2 opacity-0 transition-all duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <div className="rounded-2xl border border-border/60 bg-popover/95 p-2 text-popover-foreground shadow-xl backdrop-blur-xl">
                  <div className="flex flex-col gap-1">
                    {item.items?.map((subItem) => (
                      <DropdownItemCard
                        key={subItem.title}
                        item={subItem}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        }

        return (
          <Link
            key={item.title}
            href={item.href ?? "#"}
            target={item.isExternal ? "_blank" : undefined}
            rel={item.isExternal ? "noopener noreferrer" : undefined}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              linkColorClass,
            )}
          >
            <span>{item.title}</span>
            {item.badge ? (
              <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                {item.badge}
              </Badge>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
