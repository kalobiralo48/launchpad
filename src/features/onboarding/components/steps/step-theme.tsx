"use client";

import { CheckIcon, LaptopIcon, MoonIcon, SunIcon } from "lucide-react";
import React, { useEffect, type JSX } from "react";

import { applyThemeToDocument, THEME_STORAGE_KEY } from "@/shared/lib/theme";
import { cn } from "@/shared/lib/utils";

import type { OnboardingFormData } from "../../types/onboarding";

export interface StepThemeProps {
  formData: OnboardingFormData;
  updateFormData: (partial: Partial<OnboardingFormData>) => void;
}

const themeOptions: {
  id: "light" | "dark" | "system";
  label: string;
  description: string;
  icon: typeof SunIcon;
}[] = [
  {
    id: "dark",
    label: "Dark Mode",
    description: "Deep obsidian slate with high-contrast text and low eye strain.",
    icon: MoonIcon,
  },
  {
    id: "light",
    label: "Light Mode",
    description: "Crisp white canvas with sharp typography and neutral contrast.",
    icon: SunIcon,
  },
  {
    id: "system",
    label: "System Sync",
    description: "Automatically matches your operating system schedule.",
    icon: LaptopIcon,
  },
];

function syncThemeSelection(
  theme: "light" | "dark" | "system",
): () => void {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota / access errors in private browsing
    }
  }
  return applyThemeToDocument(theme);
}

export function StepTheme({ formData, updateFormData }: StepThemeProps): JSX.Element {
  const selectedTheme = formData.themePreference;

  useEffect(() => syncThemeSelection(selectedTheme), [selectedTheme]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-medium text-foreground">Multi-Theme Engine</span>
        <p className="text-xs text-muted-foreground leading-relaxed">
          The starter kit is pre-configured with OKLCH semantic tokens. Switch between modes below to preview changes live across the entire interface.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {themeOptions.map((opt) => {
          const Icon = opt.icon;
          const isSelected = selectedTheme === opt.id;

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                updateFormData({ themePreference: opt.id });
              }}
              className={cn(
                "flex items-center justify-between rounded-2xl border p-3.5 text-left transition-all",
                isSelected
                  ? "border-primary bg-primary/5 shadow-xs"
                  : "border-border/60 bg-card/60 hover:border-border hover:bg-muted/30",
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex size-9 items-center justify-center rounded-xl border",
                    isSelected
                      ? "border-primary/20 bg-primary text-primary-foreground"
                      : "border-border/60 bg-muted/30 text-muted-foreground",
                  )}
                >
                  <Icon className="size-4.5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-foreground">{opt.label}</span>
                  <span className="text-[11px] text-muted-foreground">{opt.description}</span>
                </div>
              </div>

              {isSelected ? (
                <div className="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <CheckIcon className="size-3" />
                </div>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
