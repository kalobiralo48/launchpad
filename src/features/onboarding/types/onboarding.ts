import type { ActionResult } from "@/shared/types/action";

export type OnboardingStepId =
  | "profile"
  | "theme"
  | "sidebar"
  | "blog-engine"
  | "launch";

export interface OnboardingStepDefinition {
  id: OnboardingStepId;
  eyebrow: string;
  title: string;
  badge: string;
  description: string;
  category: "personalization" | "feature-tour" | "ready";
}

export interface OnboardingConfig {
  /**
   * Master toggle: set to false to completely disable onboarding in this starter kit.
   * When disabled, un-onboarded users are directed immediately to the dashboard.
   */
  enabled: boolean;
  /**
   * Display brand name used across the onboarding header and welcome copy.
   */
  brandName: string;
  /**
   * Whether to display the persistent 'Save and exit' action allowing users to bypass the tour.
   */
  allowSkip: boolean;
  /**
   * Route to redirect the user to once onboarding is completed or skipped.
   */
  redirectAfterOnboarding: string;
  /**
   * Array of declarative step definitions in execution order.
   */
  steps: OnboardingStepDefinition[];
}

export interface OnboardingFormData {
  username: string;
  name: string;
  image?: string;
  joinedYear: number;
  themePreference: "light" | "dark" | "system";
}

export interface OnboardingUserUpdatePayload {
  onboardingCompleted: boolean;
  updatedAt: Date;
  username?: string;
  displayUsername?: string;
  name?: string;
  image?: string;
}

export type { CompleteOnboardingInput } from "../config/onboarding";

export interface CompleteOnboardingData {
  completed: boolean;
}

export type CompleteOnboardingResult = ActionResult<CompleteOnboardingData>;
