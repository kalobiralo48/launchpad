"use client";

import { useRouter } from "next/navigation";
import { useEffect, type JSX, type ReactNode } from "react";

import { authClient } from "@/features/auth/client";
import { AuthDialog } from "@/features/auth/components/auth-dialog";
import { Header } from "@/shared/components/layouts/header";
import { useDialog } from "@/shared/hooks/use-dialog";

export interface PublicLayoutProps {
  children: ReactNode;
}

export default function PublicLayout({ children }: PublicLayoutProps): JSX.Element {
  const router = useRouter();
  const { data: session, isPending: isSessionLoading } = authClient.useSession();
  const { openDialog } = useDialog();

  useEffect(() => {
    if (
      session?.user &&
      "onboardingCompleted" in session.user &&
      session.user.onboardingCompleted === false
    ) {
      router.push("/onboarding");
      router.refresh();
    }
  }, [router, session?.user]);

  const handleSignOut = async (): Promise<void> => {
    await authClient.signOut();
    router.refresh();
  };

  const handleOpenAuth = (mode: "sign-in" | "sign-up"): void => {
    openDialog(
      AuthDialog,
      { initialMode: mode, redirectUrl: "/dashboard" },
      { className: "rounded-3xl sm:p-8 max-w-[440px]" },
    );
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <Header
        user={session?.user}
        isLoading={isSessionLoading}
        onSignOut={handleSignOut}
        onOpenAuth={handleOpenAuth}
      />
      <div className="flex-1">{children}</div>
    </div>
  );
}
