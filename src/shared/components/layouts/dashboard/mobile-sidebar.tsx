"use client";

import { XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, type JSX } from "react";

import { sidebarConfig as defaultSidebarConfig } from "@/shared/config/sidebar";
import { cn } from "@/shared/lib/utils";

import type { SidebarConfig, SidebarUser } from "../../../types/sidebar";

import { SidebarIcon } from "./sidebar-icons";
import { SidebarUserPopover } from "./sidebar-user-popover";

export interface MobileSidebarProps {
  config?: SidebarConfig;
  user: SidebarUser;
  isOpen: boolean;
  onClose: () => void;
  onSignOut?: () => void | Promise<void>;
}

export function MobileSidebar({
  config = defaultSidebarConfig,
  user,
  isOpen,
  onClose,
  onSignOut,
}: MobileSidebarProps): JSX.Element | null {
  const pathname = usePathname();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        role="presentation"
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      <aside className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col justify-between border-r border-border bg-card p-4 shadow-2xl animate-in slide-in-from-left duration-200">
        <div className="flex flex-1 flex-col gap-5 overflow-hidden min-h-0">
          <div className="flex items-center justify-between border-b border-border/50 pb-3">
            <Link
              href={config.logo.href}
              onClick={onClose}
              className="flex items-center gap-2.5 overflow-hidden"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold shadow-2xs">
                <SidebarIcon name={config.logo.icon} className="size-4.5" />
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="truncate font-secondary text-sm font-bold tracking-tight text-foreground">
                  {config.logo.title}
                </span>
                {config.logo.subtitle ? (
                  <span className="truncate text-[10px] text-muted-foreground">
                    {config.logo.subtitle}
                  </span>
                ) : null}
              </div>
            </Link>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close mobile sidebar"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <XIcon className="size-4" />
            </button>
          </div>

          <nav className="flex flex-1 flex-col gap-4 overflow-y-auto pr-1">
            {config.navGroups.map((group) => (
              <div key={group.title} className="flex flex-col gap-1">
                <span className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground/70">
                  {group.title}
                </span>
                <div className="flex flex-col gap-1">
                  {group.items.map((item) => {
                    const isActive = item.exact
                      ? pathname === item.href
                      : pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        className={cn(
                          "group flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-all duration-150",
                          isActive
                            ? "bg-primary/10 text-primary font-semibold shadow-2xs"
                            : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                        )}
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <SidebarIcon
                            name={item.icon}
                            className={cn(
                              "size-4 shrink-0 transition-colors",
                              isActive
                                ? "text-primary"
                                : "text-muted-foreground group-hover:text-foreground",
                            )}
                          />
                          <span className="truncate">{item.title}</span>
                        </div>

                        {item.badge ? (
                          <span className="rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-medium text-primary">
                            {item.badge}
                          </span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div className="border-t border-border/50 pt-3 shrink-0">
          <SidebarUserPopover
            user={user}
            config={config.popover}
            isCollapsed={false}
            onSignOut={onSignOut}
          />
        </div>
      </aside>
    </div>
  );
}
