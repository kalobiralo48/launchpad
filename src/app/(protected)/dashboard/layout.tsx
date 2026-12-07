import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { JSX, ReactNode } from "react";

import { DashboardAuthShell } from "@/features/auth/components/dashboard-auth-shell";
import { getSession } from "@/features/auth/services/session";
import { onboardingConfig } from "@/features/onboarding/config/onboarding";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}): Promise<JSX.Element> {
  const session = await getSession();

  if (!session?.user) {
    redirect("/");
  }

  if (onboardingConfig.enabled && !session.user.onboardingCompleted) {
    redirect("/onboarding");
  }

  const cookieStore = await cookies();
  const defaultCollapsed = cookieStore.get("sidebar_collapsed")?.value === "true";

  const user = session.user;
  const displayName = user.name.trim().length > 0 ? user.name : "User";

  return (
    <DashboardAuthShell
      user={{
        name: displayName,
        username: user.username,
        email: user.email,
        image: user.image,
      }}
      defaultCollapsed={defaultCollapsed}
    >
      {children}
    </DashboardAuthShell>
  );
}
