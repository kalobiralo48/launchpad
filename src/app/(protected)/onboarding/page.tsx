import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { JSX } from "react";

import { getSession } from "@/features/auth/services/session";
import { OnboardingContainer } from "@/features/onboarding/components/onboarding-container";
import { onboardingConfig } from "@/features/onboarding/config/onboarding";

export const metadata: Metadata = {
  title: `Welcome to ${onboardingConfig.brandName} • Identity Setup`,
  description: "Complete your initial workspace configuration.",
};

export const instant = false;

interface OnboardingPageProps {
  searchParams: Promise<{
    revisit?: string;
  }>;
}

export default async function OnboardingPage({
  searchParams,
}: OnboardingPageProps): Promise<JSX.Element> {
  const session = await getSession();

  if (!session?.user) {
    redirect("/");
  }

  // If onboarding is disabled by starter kit developers, bypass directly to dashboard
  if (!onboardingConfig.enabled) {
    redirect(onboardingConfig.redirectAfterOnboarding);
  }

  const { revisit } = await searchParams;

  // If user has already completed onboarding, route them directly to dashboard unless revisiting
  if (session.user.onboardingCompleted && revisit !== "1") {
    redirect(onboardingConfig.redirectAfterOnboarding);
  }

  return (
    <OnboardingContainer
      initialUser={{
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        username: session.user.username,
        image: session.user.image,
        createdAt: session.user.createdAt,
      }}
    />
  );
}
