"use client";

import { useRouter } from "next/navigation";
import type { JSX, ReactNode } from "react";

import { DashboardShell } from "@/shared/components/layouts/dashboard";
import type { SidebarUser } from "@/shared/types/sidebar";

import { authClient } from "../client";

interface DashboardAuthShellProps {
  user: SidebarUser;
  defaultCollapsed: boolean;
  children: ReactNode;
}

export function DashboardAuthShell({
  user,
  defaultCollapsed,
  children,
}: DashboardAuthShellProps): JSX.Element {
  const router = useRouter();

  const handleSignOut = async (): Promise<void> => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <DashboardShell
      user={user}
      defaultCollapsed={defaultCollapsed}
      onSignOut={handleSignOut}
    >
      {children}
    </DashboardShell>
  );
}
