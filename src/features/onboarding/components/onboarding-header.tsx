"use client";

import { ArrowUpRightIcon } from "lucide-react";
import React, { type JSX } from "react";

import { cn } from "@/shared/lib/utils";

export interface OnboardingHeaderProps {
  brandName: string;
  currentStepIndex: number;
  totalSteps: number;
  allowSkip: boolean;
  isSubmitting: boolean;
  onSkip: () => void;
}

function LaunchpadLogoMark(): JSX.Element {
  return (
    <div className="flex size-7 items-center justify-center rounded-lg">
      <svg viewBox="0 0 28 24" className="size-6" aria-hidden="true">
        <path d="M2 21L9.5 3H14.5L7 21H2Z" fill="var(--primary)" />
        <path d="M12.5 21L20 3H25L17.5 21H12.5Z" fill="var(--primary)" opacity="0.45" />
      </svg>
    </div>
  );
}

export function OnboardingHeader({
  brandName,
  currentStepIndex,
  totalSteps,
  allowSkip,
  isSubmitting,
  onSkip,
}: OnboardingHeaderProps): JSX.Element {
  return (
    <header className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-6 sm:px-10">
      {/* Left Brand Mark */}
      <div className="flex items-center gap-2.5">
        <LaunchpadLogoMark />
        <span className="font-secondary text-lg font-bold tracking-tight text-foreground">
          {brandName}
        </span>
      </div>

      {/* Center Step Indicator & Segmented Dashes */}
      <div
        className="hidden sm:flex items-center gap-3.5"
        aria-label={`Step ${currentStepIndex + 1} of ${totalSteps}`}
      >
        <span className="text-xs font-medium text-muted-foreground">
          Step {currentStepIndex + 1} of {totalSteps}
        </span>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalSteps }).map((_, index) => (
            <span
              key={`step-dash-${String(index + 1)}`}
              className={cn(
                "h-[2px] w-7 rounded-full transition-colors duration-300",
                index <= currentStepIndex ? "bg-primary" : "bg-border",
              )}
            />
          ))}
        </div>
      </div>

      {/* Right Save & Exit Action */}
      <div className="flex items-center">
        {allowSkip ? (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onSkip}
            className="inline-flex items-center gap-1 text-xs font-medium text-foreground/80 transition-colors hover:text-foreground disabled:opacity-50"
          >
            <span>Save and exit</span>
            <ArrowUpRightIcon className="size-3.5 text-muted-foreground" />
          </button>
        ) : null}
      </div>
    </header>
  );
}
