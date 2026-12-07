"use client";

import { AnimatePresence, motion } from "motion/react";
import React, { type JSX } from "react";

import type { OnboardingFormData, OnboardingStepId } from "../types/onboarding";

import {
  BlogPreviewMock,
  LaunchPreviewMock,
  ProfilePreviewMock,
  SidebarPreviewMock,
  ThemePreviewMock,
} from "./preview-mocks";

export interface OnboardingPreviewCanvasProps {
  activeStep: OnboardingStepId;
  formData: OnboardingFormData;
}

export function OnboardingPreviewCanvas({
  activeStep,
  formData,
}: OnboardingPreviewCanvasProps): JSX.Element {
  return (
    <div className="relative flex h-full w-full items-center justify-center py-6 sm:py-8">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeStep}
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="relative z-10 w-full max-w-md"
        >
          {activeStep === "profile" && <ProfilePreviewMock formData={formData} />}
          {activeStep === "theme" && <ThemePreviewMock formData={formData} />}
          {activeStep === "sidebar" && <SidebarPreviewMock />}
          {activeStep === "blog-engine" && <BlogPreviewMock />}
          {activeStep === "launch" && <LaunchPreviewMock formData={formData} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
