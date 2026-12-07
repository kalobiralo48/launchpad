"use client";

import { CheckCircle2Icon, ShieldCheckIcon } from "lucide-react";
import React, { type JSX } from "react";

import type { OnboardingFormData } from "../../types/onboarding";

export interface StepLaunchProps {
  formData: OnboardingFormData;
}

export function StepLaunch({ formData }: StepLaunchProps): JSX.Element {
  const summaryItems = [
    { label: "Account Handle", value: `@${formData.username || "user"}` },
    { label: "Display Name", value: formData.name || formData.username || "User" },
    { label: "Theme Preference", value: formData.themePreference.toUpperCase() },
    { label: "Sidebar Configuration", value: "Ready (Collapsible Rail)" },
    { label: "PostgreSQL Blog CMS", value: "Ready (Block-Based Schema)" },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-500">
          <ShieldCheckIcon className="size-4" />
          <span>Setup Verified & Ready</span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Your workspace configuration is complete. You can modify any of these settings or step configurations inside the codebase.
        </p>
      </div>

      <div className="flex flex-col rounded-2xl border border-border/60 bg-card/80 divide-y divide-border/50 shadow-2xs">
        {summaryItems.map((item) => (
          <div key={item.label} className="flex items-center justify-between p-3 text-xs">
            <span className="text-muted-foreground">{item.label}</span>
            <span className="font-mono font-medium text-foreground">{item.value}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-600 dark:text-emerald-400">
        <CheckCircle2Icon className="size-4 shrink-0" />
        <span>Click below to complete onboarding and enter your live dashboard.</span>
      </div>
    </div>
  );
}
