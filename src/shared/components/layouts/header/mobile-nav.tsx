"use client";

import {
  ChevronDownIcon,
  ChevronUpIcon,
  ExternalLinkIcon,
  LogOutIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState, type JSX } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Logo } from "@/shared/components/ui/logo";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useBodyScrollLock } from "@/shared/hooks/use-body-scroll-lock";
import { useKeyboardShortcut } from "@/shared/hooks/use-keyboard-shortcut";
import { cn } from "@/shared/lib/utils";

import type {
  HeaderActionItem,
  HeaderSegmentedSwitchConfig,
  HeaderUser,
  NavItem,
} from "../../../types/header";

export interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen?: () => void;
  items: NavItem[];
  segmentedSwitch?: HeaderSegmentedSwitchConfig;
  action: HeaderActionItem;
  sessionUser?: HeaderUser | null;
  isLoading?: boolean;
  onSignOut?: () => void | Promise<void>;
  onOpenAuth?: (mode: "sign-in" | "sign-up") => void;
}

function getUserInitial(name?: string | null, email?: string | null): string {
  const nameChar = name?.trim().charAt(0);
  if (nameChar) {
    return nameChar.toUpperCase();
  }
  const emailChar = email?.trim().charAt(0);
  if (emailChar) {
    return emailChar.toUpperCase();
  }
  return "U";
}

function MobileDrawerSection({
  items,
  onClose,
}: {
  items: NavItem[];
  onClose: () => void;
}): JSX.Element {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  return (
    <nav className="flex flex-col gap-1.5" aria-label="Mobile Navigation Drawer">
      {items.map((item) => {
        const hasDropdown = Boolean(item.items && item.items.length > 0);
        const isExpanded = openDropdown === item.title;

        if (hasDropdown) {
          return (
            <div key={item.title} className="flex flex-col">
              <button
                type="button"
                onClick={() => {
                  setOpenDropdown((prev) => (prev === item.title ? null : item.title));
                }}
                className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted/50"
              >
                <span>{item.title}</span>
                <ChevronDownIcon
                  className={cn(
                    "size-4 text-muted-foreground transition-transform duration-200",
                    isExpanded && "rotate-180 text-foreground",
                  )}
                />
              </button>

              {isExpanded ? (
                <div className="ml-3 flex flex-col gap-1 border-l border-border/50 pl-3 pt-1">
                  {item.items?.map((subItem) => (
                    <Link
                      key={subItem.title}
                      href={subItem.href}
                      onClick={onClose}
                      className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                    >
                      <span>{subItem.title}</span>
                      {subItem.badge ? (
                        <Badge variant="secondary" className="text-[10px]">
                          {subItem.badge}
                        </Badge>
                      ) : null}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          );
        }

        return (
          <Link
            key={item.title}
            href={item.href ?? "#"}
            onClick={onClose}
            className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted/50"
          >
            <span>{item.title}</span>
            {item.badge ? (
              <Badge variant="secondary" className="text-[10px]">
                {item.badge}
              </Badge>
            ) : null}
            {!item.badge && item.isExternal ? (
              <ExternalLinkIcon className="size-3.5 text-muted-foreground" />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

function MobileDrawerAuth({
  sessionUser,
  isLoading,
  onSignOut,
  onOpenAuth,
  onClose,
}: {
  sessionUser?: HeaderUser | null;
  isLoading?: boolean;
  onSignOut?: () => void | Promise<void>;
  onOpenAuth?: (mode: "sign-in" | "sign-up") => void;
  onClose: () => void;
}): JSX.Element | null {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-2 border-t border-border/40 pt-4" aria-label="Loading authentication">
        <Skeleton className="h-10 w-full rounded-full" />
        <Skeleton className="h-10 w-full rounded-full" />
      </div>
    );
  }

  if (sessionUser) {
    return (
      <div className="grid grid-cols-2 gap-2 border-t border-border/40 pt-4">
        <Link
          href="/dashboard"
          onClick={onClose}
          className="flex h-10 items-center justify-center rounded-full border border-border/60 bg-muted/40 text-xs font-medium text-foreground hover:bg-muted/70 transition-colors"
        >
          Dashboard
        </Link>
        <Button
          variant="outline"
          className="w-full justify-center gap-2 rounded-full text-xs"
          onClick={() => {
            void onSignOut?.();
            onClose();
          }}
        >
          <LogOutIcon className="size-4" />
          <span>Sign Out</span>
        </Button>
      </div>
    );
  }

  if (onOpenAuth) {
    return (
      <div className="grid grid-cols-2 gap-2 border-t border-border/40 pt-4">
        <Button
          variant="outline"
          className="w-full justify-center rounded-full text-xs"
          onClick={() => {
            onClose();
            onOpenAuth("sign-in");
          }}
        >
          Sign In
        </Button>
        <Button
          className="w-full justify-center rounded-full text-xs font-semibold"
          onClick={() => {
            onClose();
            onOpenAuth("sign-up");
          }}
        >
          Get Started
        </Button>
      </div>
    );
  }

  return null;
}

function MobileDrawer({
  isOpen,
  onClose,
  items,
  sessionUser,
  isLoading,
  onSignOut,
  onOpenAuth,
}: {
  isOpen: boolean;
  onClose: () => void;
  items: NavItem[];
  sessionUser?: HeaderUser | null;
  isLoading?: boolean;
  onSignOut?: () => void | Promise<void>;
  onOpenAuth?: (mode: "sign-in" | "sign-up") => void;
}): JSX.Element | null {
  useBodyScrollLock(isOpen);
  useKeyboardShortcut("Escape", onClose, { enabled: isOpen, ignoreInputs: false });

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation"
      className="fixed inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-sm animate-in fade-in-0 duration-200 md:hidden"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[80vh] w-full overflow-y-auto rounded-t-3xl border-t border-border/50 bg-background/95 p-6 shadow-2xl backdrop-blur-2xl animate-in slide-in-from-bottom-6 duration-200">
        <div className="flex items-center justify-between border-b border-border/40 pb-4">
          <Logo />
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <XIcon className="size-4.5" />
          </button>
        </div>

        <div className="py-4">
          <MobileDrawerSection items={items} onClose={onClose} />
        </div>

        <MobileDrawerAuth
          sessionUser={sessionUser}
          isLoading={isLoading}
          onSignOut={onSignOut}
          onOpenAuth={onOpenAuth}
          onClose={onClose}
        />
      </div>
    </div>
  );
}

function MobileDockAuth({
  sessionUser,
  isLoading,
  onSignOut,
  onOpenAuth,
  action,
}: {
  sessionUser?: HeaderUser | null;
  isLoading?: boolean;
  onSignOut?: () => void | Promise<void>;
  onOpenAuth?: (mode: "sign-in" | "sign-up") => void;
  action: HeaderActionItem;
}): JSX.Element {
  if (isLoading) {
    return <Skeleton className="h-7 w-20 rounded-full" />;
  }

  if (sessionUser) {
    return (
      <button
        type="button"
        onClick={() => {
          void onSignOut?.();
        }}
        className="flex items-center gap-1.5 rounded-full pr-2 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <Avatar size="sm" className="ring-1 ring-border/50">
          {sessionUser.image ? (
            <AvatarImage src={sessionUser.image} alt={sessionUser.name ?? "User"} />
          ) : null}
          <AvatarFallback>{getUserInitial(sessionUser.name, sessionUser.email)}</AvatarFallback>
        </Avatar>
      </button>
    );
  }

  if (onOpenAuth) {
    return (
      <button
        type="button"
        onClick={() => {
          onOpenAuth("sign-up");
        }}
        className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
      >
        {action.title}
      </button>
    );
  }

  return (
    <Link
      href={action.href}
      className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
    >
      {action.title}
    </Link>
  );
}

function MobileBottomDock({
  segmentedSwitch,
  action,
  sessionUser,
  isLoading,
  isOpen,
  onToggle,
  onSignOut,
  onOpenAuth,
}: {
  segmentedSwitch?: HeaderSegmentedSwitchConfig;
  action: HeaderActionItem;
  sessionUser?: HeaderUser | null;
  isLoading?: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onSignOut?: () => void | Promise<void>;
  onOpenAuth?: (mode: "sign-in" | "sign-up") => void;
}): JSX.Element {
  const pathname = usePathname();
  const isDocs = pathname.startsWith("/docs");
  const isPortfolio = !isDocs && pathname.startsWith("/portfolio");

  return (
    <aside
      aria-label="Mobile Bottom Navigation"
      className="fixed bottom-4 inset-x-4 z-40 mx-auto flex max-w-sm items-center justify-between rounded-full border border-border/50 bg-background/90 p-1.5 shadow-2xl backdrop-blur-2xl md:hidden"
    >
      {segmentedSwitch ? (
        <div className="flex items-center rounded-full bg-muted/40 p-0.5">
          <Link
            href={segmentedSwitch.docs.href}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
              isDocs
                ? "bg-foreground font-semibold text-background shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {segmentedSwitch.docs.title}
          </Link>
          <Link
            href={segmentedSwitch.portfolio.href}
            target={segmentedSwitch.portfolio.isExternal ? "_blank" : undefined}
            rel={segmentedSwitch.portfolio.isExternal ? "noopener noreferrer" : undefined}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
              isPortfolio
                ? "bg-foreground font-semibold text-background shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {segmentedSwitch.portfolio.title}
          </Link>
        </div>
      ) : null}

      <button
        type="button"
        onClick={onToggle}
        aria-label="Open mobile menu"
        className="flex size-8 items-center justify-center rounded-full border border-border/50 bg-muted/30 text-foreground transition-colors hover:bg-muted"
      >
        {isOpen ? <ChevronDownIcon className="size-4" /> : <ChevronUpIcon className="size-4" />}
      </button>

      <MobileDockAuth
        sessionUser={sessionUser}
        isLoading={isLoading}
        onSignOut={onSignOut}
        onOpenAuth={onOpenAuth}
        action={action}
      />
    </aside>
  );
}

export function MobileNav({
  isOpen,
  onClose,
  onOpen,
  items,
  segmentedSwitch,
  action,
  sessionUser,
  isLoading,
  onSignOut,
  onOpenAuth,
}: MobileNavProps): JSX.Element {
  return (
    <>
      <MobileDrawer
        isOpen={isOpen}
        onClose={onClose}
        items={items}
        sessionUser={sessionUser}
        isLoading={isLoading}
        onSignOut={onSignOut}
        onOpenAuth={onOpenAuth}
      />

      <MobileBottomDock
        segmentedSwitch={segmentedSwitch}
        action={action}
        sessionUser={sessionUser}
        isLoading={isLoading}
        isOpen={isOpen}
        onToggle={() => {
          if (isOpen) {
            onClose();
          } else {
            onOpen?.();
          }
        }}
        onSignOut={onSignOut}
        onOpenAuth={onOpenAuth}
      />
    </>
  );
}
