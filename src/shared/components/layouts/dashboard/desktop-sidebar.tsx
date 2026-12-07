"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { type JSX } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { sidebarConfig as defaultSidebarConfig } from "@/shared/config/sidebar";
import { cn } from "@/shared/lib/utils";

import type {
  SidebarConfig,
  SidebarNavGroup,
  SidebarNavItem,
  SidebarUser,
} from "../../../types/sidebar";

import { SidebarIcon } from "./sidebar-icons";
import { SidebarUserPopover } from "./sidebar-user-popover";

export interface DesktopSidebarProps {
  config?: SidebarConfig;
  user: SidebarUser;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onSignOut?: () => void | Promise<void>;
  className?: string;
}

function SidebarHeader({
  config,
  isCollapsed,
  onToggleCollapse,
}: {
  config: SidebarConfig;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}): JSX.Element {
  if (isCollapsed) {
    return (
      <div className="flex h-14 items-center justify-center border-b border-border/50 px-3">
        <Tooltip>
          <TooltipTrigger
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar (Cmd+B)"
            className="group/logo relative flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold shadow-2xs transition-all hover:bg-primary/15 cursor-pointer"
          >
            <SidebarIcon
              name={config.logo.icon}
              className="size-4.5 transition-opacity group-hover/logo:opacity-0"
            />
            <SidebarIcon
              name="PanelLeftOpen"
              className="absolute size-4.5 opacity-0 transition-opacity group-hover/logo:opacity-100"
            />
          </TooltipTrigger>
          <TooltipContent side="right">
            <span>Expand sidebar (Cmd+B)</span>
          </TooltipContent>
        </Tooltip>
      </div>
    );
  }

  return (
    <div className="flex h-14 items-center justify-between border-b border-border/50 px-3">
      <Link
        href={config.logo.href}
        className="flex items-center gap-2.5 overflow-hidden transition-colors hover:opacity-90"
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

      <Tooltip>
        <TooltipTrigger
          type="button"
          onClick={onToggleCollapse}
          aria-label="Collapse sidebar (Cmd+B)"
          className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
        >
          <SidebarIcon name="PanelLeftClose" className="size-4" />
        </TooltipTrigger>
        <TooltipContent side="right">
          <span>Collapse sidebar (Cmd+B)</span>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}

function NavItemExpanded({
  item,
  isActive,
}: {
  item: SidebarNavItem;
  isActive: boolean;
}): JSX.Element {
  return (
    <Link
      href={item.href}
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
            isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground",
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
}

function NavItemCollapsed({
  item,
  isActive,
}: {
  item: SidebarNavItem;
  isActive: boolean;
}): JSX.Element {
  return (
    <Tooltip>
      <TooltipTrigger
        render={(props) => (
          <Link
            {...props}
            href={item.href}
            className={cn(
              "flex size-9 items-center justify-center rounded-xl transition-all duration-150",
              isActive
                ? "bg-primary/10 text-primary shadow-2xs"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
          >
            <SidebarIcon name={item.icon} className="size-4" />
          </Link>
        )}
      />
      <TooltipContent side="right">
        <span>{item.title}</span>
        {item.badge ? (
          <span className="ml-1.5 rounded-full bg-foreground/15 px-1 py-0.2 text-[9px] font-mono">
            {item.badge}
          </span>
        ) : null}
      </TooltipContent>
    </Tooltip>
  );
}

function SidebarNavGroupView({
  group,
  pathname,
  isCollapsed,
}: {
  group: SidebarNavGroup;
  pathname: string;
  isCollapsed: boolean;
}): JSX.Element {
  return (
    <div className="flex flex-col gap-1">
      {!isCollapsed ? (
        <span className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground/70">
          {group.title}
        </span>
      ) : (
        <div className="my-1 border-t border-border/40" />
      )}

      <div className={cn("flex flex-col gap-1", isCollapsed && "items-center")}>
        {group.items.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));

          if (isCollapsed) {
            return (
              <NavItemCollapsed
                key={item.href}
                item={item}
                isActive={isActive}
              />
            );
          }

          return (
            <NavItemExpanded
              key={item.href}
              item={item}
              isActive={isActive}
            />
          );
        })}
      </div>
    </div>
  );
}

export function DesktopSidebar({
  config = defaultSidebarConfig,
  user,
  isCollapsed,
  onToggleCollapse,
  onSignOut,
  className,
}: DesktopSidebarProps): JSX.Element {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "sticky top-0 h-screen hidden md:flex flex-col justify-between border-r border-border/50 bg-card/40 transition-all duration-200 ease-in-out shrink-0 select-none",
        isCollapsed ? "w-16" : "w-64",
        className,
      )}
    >
      <div className="flex flex-1 flex-col overflow-hidden min-h-0">
        <SidebarHeader
          config={config}
          isCollapsed={isCollapsed}
          onToggleCollapse={onToggleCollapse}
        />

        <nav className="flex flex-1 flex-col gap-4 overflow-y-auto p-2">
          {config.navGroups.map((group) => (
            <SidebarNavGroupView
              key={group.title}
              group={group}
              pathname={pathname}
              isCollapsed={isCollapsed}
            />
          ))}
        </nav>
      </div>

      <div className={cn("border-t border-border/50 p-2 shrink-0", isCollapsed && "flex justify-center")}>
        <SidebarUserPopover
          user={user}
          config={config.popover}
          isCollapsed={isCollapsed}
          onSignOut={onSignOut}
        />
      </div>
    </aside>
  );
}
