"use client";

import {
  AlertCircleIcon,
  ArrowLeftIcon,
  ArrowUpRightIcon,
  Loader2Icon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useCallback, useState, type JSX } from "react";

import { syncAuthClientSession } from "@/features/auth/client";

import { onboardingConfig, USERNAME_PATTERN } from "../config/onboarding";
import { completeOnboardingAction } from "../services/complete-onboarding";
import type { OnboardingFormData, OnboardingStepId } from "../types/onboarding";

import { OnboardingHeader } from "./onboarding-header";
import { OnboardingPreviewCanvas } from "./onboarding-preview-canvas";
import { StepBlogEngine } from "./steps/step-blog-engine";
import { StepLaunch } from "./steps/step-launch";
import { StepProfile } from "./steps/step-profile";
import { StepSidebar } from "./steps/step-sidebar";
import { StepTheme } from "./steps/step-theme";

export interface OnboardingContainerProps {
  initialUser?: {
    id: string;
    email?: string;
    name?: string | null;
    username?: string | null;
    image?: string | null;
    createdAt?: Date | string;
  };
}

function resolveJoinedYear(createdAt?: Date | string): number {
  if (!createdAt) {
    return new Date().getFullYear();
  }
  const parsed = typeof createdAt === "string" ? new Date(createdAt) : createdAt;
  const year = parsed.getFullYear();
  return Number.isNaN(year) ? new Date().getFullYear() : year;
}

function getSafeImageUrl(image?: string): string {
  if (!image || image.startsWith("blob:")) {
    return "";
  }
  return image;
}

function renderStepContent(
  stepId: OnboardingStepId,
  formData: OnboardingFormData,
  updateFormData: (partial: Partial<OnboardingFormData>) => void,
  onAvatarUploadingChange: (isUploading: boolean) => void,
): JSX.Element {
  switch (stepId) {
    case "profile":
      return (
        <StepProfile
          formData={formData}
          updateFormData={updateFormData}
          onUploadingChange={onAvatarUploadingChange}
        />
      );
    case "theme":
      return <StepTheme formData={formData} updateFormData={updateFormData} />;
    case "sidebar":
      return <StepSidebar />;
    case "blog-engine":
      return <StepBlogEngine />;
    case "launch":
      return <StepLaunch formData={formData} />;
  }
}

function NextButtonLabel({
  isSubmitting,
  isLastStep,
}: {
  isSubmitting: boolean;
  isLastStep: boolean;
}): JSX.Element {
  if (isSubmitting) {
    return (
      <>
        <Loader2Icon className="size-3.5 animate-spin" />
        <span>Saving...</span>
      </>
    );
  }
  return (
    <>
      <span>{isLastStep ? "Enter Dashboard" : "Continue"}</span>
      <ArrowUpRightIcon className="size-3.5" />
    </>
  );
}

function OnboardingErrorBanner({
  message,
}: {
  message: string | null;
}): JSX.Element | null {
  if (!message) {
    return null;
  }
  return (
    <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
      <AlertCircleIcon className="size-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function OnboardingStepIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}): JSX.Element {
  return (
    <>
      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
        {eyebrow}
      </span>
      <h1 className="mt-3 font-display text-4xl font-medium tracking-tight leading-[1.12] text-foreground sm:text-[42px]">
        {title}
      </h1>
      <p className="mt-3.5 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </>
  );
}

function OnboardingFooter({
  canGoBack,
  isSubmitting,
  isBlocked,
  isLastStep,
  onBack,
  onNext,
}: {
  canGoBack: boolean;
  isSubmitting: boolean;
  isBlocked: boolean;
  isLastStep: boolean;
  onBack: () => void;
  onNext: () => void;
}): JSX.Element {
  return (
    <div className="mt-12 flex items-center justify-between">
      <button
        type="button"
        disabled={!canGoBack || isSubmitting}
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/80 transition-colors hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
      >
        <ArrowLeftIcon className="size-3.5" />
        <span>Back</span>
      </button>

      <button
        type="button"
        disabled={isSubmitting || isBlocked}
        onClick={onNext}
        className="inline-flex items-center gap-1.5 rounded-full bg-primary px-6 py-2.5 text-xs font-medium text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-60"
      >
        <NextButtonLabel isSubmitting={isSubmitting} isLastStep={isLastStep} />
      </button>
    </div>
  );
}

function getStepValidationError(
  stepId: OnboardingStepId,
  username: string,
  isAvatarUploading: boolean,
): string | null {
  if (isAvatarUploading) {
    return "Please wait for your profile photo to finish uploading.";
  }
  if (stepId === "profile") {
    const cleaned = username.trim().toLowerCase();
    if (cleaned.length < 3 || !USERNAME_PATTERN.test(cleaned)) {
      return "Username must be at least 3 characters (lowercase letters, numbers, underscores).";
    }
  }
  return null;
}

export function OnboardingContainer({
  initialUser,
}: OnboardingContainerProps): JSX.Element {
  const router = useRouter();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState<OnboardingFormData>({
    username: initialUser?.username ?? "",
    name: initialUser?.name ?? "",
    image: initialUser?.image ?? "",
    joinedYear: resolveJoinedYear(initialUser?.createdAt),
    themePreference: "light",
  });

  const steps = onboardingConfig.steps;
  const currentStep = steps[currentStepIndex] ?? steps[0];
  const isLastStep = currentStepIndex === steps.length - 1;

  const updateFormData = useCallback((partial: Partial<OnboardingFormData>) => {
    setErrorMessage(null);
    setFormData((prev) => ({ ...prev, ...partial }));
  }, []);

  const submitOnboarding = useCallback(
    async (allowIncompleteProfile: boolean) => {
      setIsSubmitting(true);
      setErrorMessage(null);

      const trimmedUsername = formData.username.trim().toLowerCase();
      const validUsername =
        trimmedUsername.length >= 3 && USERNAME_PATTERN.test(trimmedUsername);

      const result = await completeOnboardingAction({
        username: allowIncompleteProfile && !validUsername ? "" : trimmedUsername,
        name: formData.name.trim(),
        image: getSafeImageUrl(formData.image),
        themePreference: formData.themePreference,
      });

      if (!result.success) {
        setIsSubmitting(false);
        setErrorMessage(result.error);
        return;
      }

      await syncAuthClientSession();
      setIsSubmitting(false);
      router.push(onboardingConfig.redirectAfterOnboarding);
      router.refresh();
    },
    [formData, router],
  );

  const handleNext = (): void => {
    const validationError = getStepValidationError(
      currentStep.id,
      formData.username,
      isAvatarUploading,
    );
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage(null);
    if (isLastStep) {
      void submitOnboarding(false);
    } else {
      setCurrentStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }
  };

  const handleBack = (): void => {
    setErrorMessage(null);
    setCurrentStepIndex((prev) => Math.max(prev - 1, 0));
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <OnboardingHeader
        brandName={onboardingConfig.brandName}
        currentStepIndex={currentStepIndex}
        totalSteps={steps.length}
        allowSkip={onboardingConfig.allowSkip}
        isSubmitting={isSubmitting}
        onSkip={() => {
          void submitOnboarding(true);
        }}
      />

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-between gap-12 px-6 py-8 sm:px-10 lg:flex-row lg:py-12">
        {/* Left Column: Editorial Form & Controls */}
        <div className="flex w-full max-w-[420px] flex-col">
          <div className="flex flex-col">
            <OnboardingStepIntro
              eyebrow={currentStep.eyebrow}
              title={currentStep.title}
              description={currentStep.description}
            />

            <div className="mt-4">
              <OnboardingErrorBanner message={errorMessage} />
            </div>

            <div className="mt-8">
              {renderStepContent(
                currentStep.id,
                formData,
                updateFormData,
                setIsAvatarUploading,
              )}
            </div>
          </div>

          <OnboardingFooter
            canGoBack={currentStepIndex > 0}
            isSubmitting={isSubmitting}
            isBlocked={isAvatarUploading}
            isLastStep={isLastStep}
            onBack={handleBack}
            onNext={handleNext}
          />
        </div>

        {/* Right Column: Borderless Floating Preview Canvas */}
        <div className="flex w-full flex-1 items-center justify-center">
          <OnboardingPreviewCanvas activeStep={currentStep.id} formData={formData} />
        </div>
      </main>
    </div>
  );
}
