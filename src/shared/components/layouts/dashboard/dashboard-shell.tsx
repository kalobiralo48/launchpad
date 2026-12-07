"use client";

import React, { type JSX, type ReactNode } from "react";

import type { SidebarConfig, SidebarUser } from "../../../types/sidebar";

import {
  DashboardMobileHeader,
  DashboardSidebar,
  SidebarProvider,
} from "./dashboard-sidebar";

export interface DashboardShellProps {
  user: SidebarUser;
  config?: SidebarConfig;
  defaultCollapsed?: boolean;
  onSignOut?: () => void | Promise<void>;
  children: ReactNode;
}

export function DashboardShell({
  user,
  config,
  defaultCollapsed = false,
  onSignOut,
  children,
}: DashboardShellProps): JSX.Element {
  return (
    <SidebarProvider defaultCollapsed={defaultCollapsed}>
      <div className="flex h-screen overflow-hidden bg-background text-foreground">
        <DashboardSidebar
          config={config}
          user={user}
          onSignOut={onSignOut}
        />

        <div className="flex flex-1 flex-col min-w-0 h-screen overflow-hidden">
          <DashboardMobileHeader config={config} />
          <main className="flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
