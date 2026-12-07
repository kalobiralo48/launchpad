"use client";

import { MenuIcon } from "lucide-react";
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type JSX,
  type ReactNode,
} from "react";

import { sidebarConfig as defaultSidebarConfig } from "@/shared/config/sidebar";
import { useKeyboardShortcut } from "@/shared/hooks/use-keyboard-shortcut";

import type { SidebarConfig, SidebarUser } from "../../../types/sidebar";

import { DesktopSidebar } from "./desktop-sidebar";
import { MobileSidebar } from "./mobile-sidebar";
import { SidebarIcon } from "./sidebar-icons";

interface SidebarContextValue {
  isCollapsed: boolean;
  toggleCollapse: () => void;
  isMobileOpen: boolean;
  openMobile: () => void;
  closeMobile: () => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar(): SidebarContextValue {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}

function setCollapsedCookie(value: boolean): void {
  if (typeof document !== "undefined") {
    // Cookie valid for 1 year across entire site
    document.cookie = `sidebar_collapsed=${String(value)}; path=/; max-age=31536000; SameSite=Lax`;
  }
}

export interface SidebarProviderProps {
  children: ReactNode;
  defaultCollapsed?: boolean;
}

export function SidebarProvider({
  children,
  defaultCollapsed = false,
}: SidebarProviderProps): JSX.Element {
  const [isCollapsed, setIsCollapsed] = useState<boolean>(defaultCollapsed);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  const toggleCollapse = useCallback(() => {
    setIsCollapsed((prev) => {
      const next = !prev;
      setCollapsedCookie(next);
      return next;
    });
  }, []);

  const openMobile = useCallback(() => {
    setIsMobileOpen(true);
  }, []);

  const closeMobile = useCallback(() => {
    setIsMobileOpen(false);
  }, []);

  // Keyboard shortcut: Cmd+B (Mac) or Ctrl+B (Windows/Linux)
  useKeyboardShortcut("mod+b", toggleCollapse);

  const contextValue = useMemo<SidebarContextValue>(
    () => ({
      isCollapsed,
      toggleCollapse,
      isMobileOpen,
      openMobile,
      closeMobile,
    }),
    [isCollapsed, toggleCollapse, isMobileOpen, openMobile, closeMobile],
  );

  return (
    <SidebarContext.Provider value={contextValue}>
      {children}
    </SidebarContext.Provider>
  );
}

export interface DashboardSidebarProps {
  config?: SidebarConfig;
  user: SidebarUser;
  onSignOut?: () => void | Promise<void>;
  className?: string;
}

export function DashboardSidebar({
  config = defaultSidebarConfig,
  user,
  onSignOut,
  className,
}: DashboardSidebarProps): JSX.Element {
  const { isCollapsed, toggleCollapse, isMobileOpen, closeMobile } = useSidebar();

  return (
    <>
      <DesktopSidebar
        config={config}
        user={user}
        isCollapsed={isCollapsed}
        onToggleCollapse={toggleCollapse}
        onSignOut={onSignOut}
        className={className}
      />
      <MobileSidebar
        config={config}
        user={user}
        isOpen={isMobileOpen}
        onClose={closeMobile}
        onSignOut={onSignOut}
      />
    </>
  );
}

export function DashboardMobileHeader({
  config = defaultSidebarConfig,
}: {
  config?: SidebarConfig;
}): JSX.Element {
  const { openMobile } = useSidebar();

  return (
    <header className="flex h-14 items-center justify-between border-b border-border/50 bg-card/60 px-4 backdrop-blur-xs md:hidden">
      <div className="flex items-center gap-2">
        <div className="flex size-7 items-center justify-center rounded-md bg-foreground text-background font-bold text-xs shadow-2xs">
          <SidebarIcon name={config.logo.icon} className="size-4" />
        </div>
        <span className="text-xs font-bold text-foreground">
          {config.logo.title}
        </span>
      </div>

      <button
        type="button"
        onClick={openMobile}
        aria-label="Open navigation menu"
        className="flex size-8 items-center justify-center rounded-md border border-border/60 bg-muted/20 text-muted-foreground hover:bg-muted/50 hover:text-foreground cursor-pointer"
      >
        <MenuIcon className="size-4" />
      </button>
    </header>
  );
}
