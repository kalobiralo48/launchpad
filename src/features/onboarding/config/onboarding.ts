import { z } from "zod";

import type { OnboardingConfig } from "../types/onboarding";

export const USERNAME_PATTERN = /^[a-z0-9_]+$/;

export const completeOnboardingSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(
      USERNAME_PATTERN,
      "Username can only contain lowercase letters, numbers, and underscores",
    )
    .optional()
    .or(z.literal("")),
  name: z.string().trim().max(100).optional().or(z.literal("")),
  image: z.url().optional().or(z.literal("")),
  themePreference: z.enum(["light", "dark", "system"]).optional(),
});

export type CompleteOnboardingInput = z.infer<typeof completeOnboardingSchema>;

export const onboardingConfig: OnboardingConfig = {
  enabled: true,
  brandName: "Launchpad",
  allowSkip: true,
  redirectAfterOnboarding: "/dashboard",
  steps: [
    {
      id: "profile",
      eyebrow: "Your Profile",
      title: "Set up your identity.",
      badge: "Step 1 of 5",
      description:
        "This helps others know who you are and connect with you across StarterKit.",
      category: "personalization",
    },
    {
      id: "theme",
      eyebrow: "Appearance",
      title: "Choose your aesthetic.",
      badge: "Step 2 of 5",
      description:
        "Select your preferred visual theme. Our dynamic multi-theme engine instantly synchronizes across all dashboard surfaces.",
      category: "personalization",
    },
    {
      id: "sidebar",
      eyebrow: "Navigation",
      title: "Modern customizable sidebar.",
      badge: "Step 3 of 5",
      description:
        "Explore the responsive navigation layout with grouped sections, collapsible states, pinned quick-links, and keyboard shortcuts.",
      category: "feature-tour",
    },
    {
      id: "blog-engine",
      eyebrow: "Publishing",
      title: "PostgreSQL blog engine.",
      badge: "Step 4 of 5",
      description:
        "More than a plain text editor — a modular, block-based publishing CMS with draggable blocks, slash commands, media embeds, and relational metadata.",
      category: "feature-tour",
    },
    {
      id: "launch",
      eyebrow: "Ready",
      title: "Ready to launch.",
      badge: "Step 5 of 5",
      description:
        "Your workspace is fully initialized with production-grade authentication, database models, and design tokens.",
      category: "ready",
    },
  ],
};
