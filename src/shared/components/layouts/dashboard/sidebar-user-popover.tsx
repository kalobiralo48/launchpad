"use client";

import { ChevronsUpDownIcon, LogOutIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState, type JSX } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";

import type { SidebarPopoverConfig, SidebarUser } from "../../../types/sidebar";

import { SidebarIcon } from "./sidebar-icons";

export interface SidebarUserPopoverProps {
  user: SidebarUser;
  config: SidebarPopoverConfig;
  isCollapsed?: boolean;
  onSignOut?: () => void | Promise<void>;
}

function UserAvatar({
  name,
  image,
}: {
  name: string;
  image?: string | null;
}): JSX.Element {
  if (image) {
    return (
      <div className="relative size-8 shrink-0 overflow-hidden rounded-md border border-border/70">
        <Image src={image} alt={name} fill className="object-cover" />
      </div>
    );
  }

  return (
    <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-foreground text-xs font-semibold text-background shadow-2xs">
      {name.trim().charAt(0).toUpperCase() || "U"}
    </div>
  );
}

function UserCardTrigger({
  user,
  isCollapsed,
}: {
  user: SidebarUser;
  isCollapsed?: boolean;
}): JSX.Element {
  if (isCollapsed) {
    return (
      <Tooltip>
        <TooltipTrigger
          type="button"
          aria-label={`User account: ${user.name}`}
          className="flex size-10 items-center justify-center rounded-lg border border-transparent transition-colors hover:border-border/60 hover:bg-muted/40 cursor-pointer"
        >
          <UserAvatar name={user.name} image={user.image} />
        </TooltipTrigger>
        <TooltipContent side="right">
          <span>{user.name}</span>
          <span className="text-muted-foreground ml-1 font-mono text-[10px]">
            (@{user.username ?? "user"})
          </span>
        </TooltipContent>
      </Tooltip>
    );
  }

  return (
    <PopoverTrigger
      type="button"
      aria-label="User account and profile menu"
      className="flex w-full items-center justify-between gap-2.5 rounded-lg border border-transparent p-2 text-left transition-colors hover:border-border/60 hover:bg-muted/40 cursor-pointer"
    >
      <div className="flex items-center gap-2.5 overflow-hidden">
        <UserAvatar name={user.name} image={user.image} />
        <div className="flex flex-col overflow-hidden">
          <span className="truncate text-xs font-medium text-foreground">
            {user.name}
          </span>
          <span className="truncate text-[10px] font-mono text-muted-foreground">
            @{user.username ?? "user"}
          </span>
        </div>
      </div>
      <ChevronsUpDownIcon className="size-3.5 shrink-0 text-muted-foreground" />
    </PopoverTrigger>
  );
}

export function SidebarUserPopover({
  user,
  config,
  isCollapsed,
  onSignOut,
}: SidebarUserPopoverProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);

  const handleSignOut = async (): Promise<void> => {
    setIsOpen(false);
    if (onSignOut) {
      await onSignOut();
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      {isCollapsed ? (
        <PopoverTrigger
          type="button"
          aria-label={`User account: ${user.name}`}
          className="flex size-10 items-center justify-center rounded-lg border border-transparent transition-colors hover:border-border/60 hover:bg-muted/40 cursor-pointer"
        >
          <UserAvatar name={user.name} image={user.image} />
        </PopoverTrigger>
      ) : (
        <UserCardTrigger user={user} isCollapsed={false} />
      )}

      <PopoverContent
        side={isCollapsed ? "right" : "top"}
        align={isCollapsed ? "end" : "start"}
        sideOffset={isCollapsed ? 12 : 8}
        className="w-64 rounded-xl border border-border/70 bg-popover p-1.5 shadow-xl"
      >
        <div className="flex items-center gap-2.5 border-b border-border/50 p-2">
          <UserAvatar name={user.name} image={user.image} />
          <div className="flex flex-col overflow-hidden">
            <span className="truncate text-xs font-semibold text-foreground">
              {user.name}
            </span>
            <span className="truncate text-[10px] font-mono text-muted-foreground">
              {user.email ?? `@${user.username ?? "user"}`}
            </span>
          </div>
        </div>

        <div className="flex flex-col py-1">
          <span className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground/70">
            Account & Profile
          </span>
          {config.userLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => {
                setIsOpen(false);
              }}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-foreground transition-colors hover:bg-muted/60"
            >
              <SidebarIcon name={item.icon} className="size-3.5 text-muted-foreground" />
              <span>{item.title}</span>
            </Link>
          ))}
        </div>

        <div className="flex flex-col border-t border-border/50 py-1">
          <span className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-muted-foreground/70">
            Workspace & Resources
          </span>
          {config.softwareLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => {
                setIsOpen(false);
              }}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-foreground transition-colors hover:bg-muted/60"
            >
              <SidebarIcon name={item.icon} className="size-3.5 text-muted-foreground" />
              <span>{item.title}</span>
            </Link>
          ))}
        </div>

        <div className="border-t border-border/50 pt-1">
          <button
            type="button"
            onClick={() => {
              void handleSignOut();
            }}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-destructive transition-colors hover:bg-destructive/10 cursor-pointer"
          >
            <LogOutIcon className="size-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
