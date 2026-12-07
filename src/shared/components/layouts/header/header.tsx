"use client";

import { MenuIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type JSX } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { Button } from "@/shared/components/ui/button";
import { Logo } from "@/shared/components/ui/logo";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { headerConfig as defaultHeaderConfig } from "@/shared/config/header";
import { useScrollThreshold } from "@/shared/hooks/use-scroll-threshold";
import { cn } from "@/shared/lib/utils";

import type { HeaderConfig, HeaderUser } from "../../../types/header";

import { DesktopNav } from "./desktop-nav";
import { MobileNav } from "./mobile-nav";

export interface HeaderProps {
  config?: HeaderConfig;
  className?: string;
  user?: HeaderUser | null;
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

function getHeaderSurfaceClass(isLanding: boolean, isScrolled: boolean): string {
  if (!isLanding) {
    return "sticky top-0 border-b border-border/40 bg-background/80 backdrop-blur-xl";
  }
  if (isScrolled) {
    return "fixed top-0 inset-x-0 border-b border-border/60 bg-background/85 backdrop-blur-xl";
  }
  return "fixed top-0 inset-x-0 border-b border-transparent bg-transparent";
}

function HeaderAuthSection({
  user,
  action,
  isLoading,
  onOpenAuth,
}: {
  user?: HeaderUser | null;
  action: HeaderConfig["actions"]["signUp"];
  isLoading?: boolean;
  onOpenAuth?: (mode: "sign-in" | "sign-up") => void;
}): JSX.Element {
  const primaryButtonClass =
    "bg-primary text-primary-foreground hover:bg-primary/90";

  if (isLoading) {
    return (
      <div className="flex items-center gap-2" aria-label="Loading authentication">
        <Skeleton className="h-8 w-16 rounded-full" />
        <Skeleton className="h-8 w-24 rounded-full" />
      </div>
    );
  }

  if (user) {
    return (
      <div className="flex items-center gap-2.5">
        <Link
          href="/dashboard"
          className={cn(
            "rounded-full px-4 py-1.5 text-xs font-semibold shadow-xs transition-colors",
            primaryButtonClass,
          )}
        >
          Dashboard
        </Link>
        <Avatar size="sm" className="ring-1 ring-border/60">
          {user.image ? (
            <AvatarImage src={user.image} alt={user.name ?? "User"} />
          ) : null}
          <AvatarFallback>{getUserInitial(user.name, user.email)}</AvatarFallback>
        </Avatar>
      </div>
    );
  }

  if (onOpenAuth) {
    return (
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            onOpenAuth("sign-in");
          }}
          className="rounded-full text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          Sign in
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={() => {
            onOpenAuth("sign-up");
          }}
          className={cn(
            "rounded-full px-4 text-xs font-semibold shadow-xs transition-colors",
            primaryButtonClass,
          )}
        >
          {action.title}
        </Button>
      </div>
    );
  }

  return (
    <Link
      href={action.href}
      className={cn(
        "inline-flex items-center justify-center rounded-full px-5 py-2 text-xs font-semibold shadow-xs transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        primaryButtonClass,
      )}
    >
      {action.title}
    </Link>
  );
}

export function Header({
  config = defaultHeaderConfig,
  className,
  user,
  isLoading,
  onSignOut,
  onOpenAuth,
}: HeaderProps): JSX.Element {
  const pathname = usePathname();
  const isScrolled = useScrollThreshold(12);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isLanding = pathname === "/";

  return (
    <>
      <header
        className={cn(
          "z-40 w-full transition-colors duration-200",
          getHeaderSurfaceClass(isLanding, isScrolled),
          className,
        )}
      >
        <div className="mx-auto grid h-16 w-full max-w-7xl grid-cols-3 items-center px-4 sm:px-6 lg:px-8">
          <div className="flex items-center">
            <Logo
              title={config.logo.title}
              subtitle={config.logo.subtitle}
              href={config.logo.href}
            />
          </div>

          <div className="flex items-center justify-center">
            <DesktopNav items={config.navItems} />
          </div>

          <div className="flex items-center justify-end gap-2">
            <div className="hidden sm:flex">
              <HeaderAuthSection
                user={user}
                action={config.actions.signUp}
                isLoading={isLoading}
                onOpenAuth={onOpenAuth}
              />
            </div>

            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => {
                setIsMobileMenuOpen((prev) => !prev);
              }}
              className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            >
              <MenuIcon className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <MobileNav
        isOpen={isMobileMenuOpen}
        onClose={() => {
          setIsMobileMenuOpen(false);
        }}
        onOpen={() => {
          setIsMobileMenuOpen(true);
        }}
        items={config.navItems}
        segmentedSwitch={config.segmentedSwitch}
        action={config.actions.signUp}
        sessionUser={user}
        isLoading={isLoading}
        onSignOut={onSignOut}
        onOpenAuth={onOpenAuth}
      />
    </>
  );
}
