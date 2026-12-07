"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import React, { useState, type JSX } from "react";

import { ForgotPasswordForm } from "./forgot-password-form";
import { OtpVerifyForm } from "./otp-verify-form";
import { ResetPasswordForm } from "./reset-password-form";
import { SignInForm } from "./sign-in-form";
import { SignUpForm } from "./sign-up-form";
import { TwoFactorForm } from "./two-factor-form";
import { VerifyEmailForm } from "./verify-email-form";

export type AuthMode =
  | "sign-in"
  | "sign-up"
  | "forgot-password"
  | "otp-verify"
  | "reset-password"
  | "2fa"
  | "verify-email";

export interface AuthDialogProps {
  initialMode?: AuthMode;
  onClose?: () => void;
  redirectUrl?: string;
  onSuccess?: () => void;
}

interface AuthDialogViewProps {
  mode: AuthMode;
  setMode: (mode: AuthMode) => void;
  resetEmail: string;
  setResetEmail: (email: string) => void;
  resetToken: string;
  setResetToken: (token: string) => void;
  unverifiedEmail: string;
  setUnverifiedEmail: (email: string) => void;
  onAuthSuccess: () => void;
}

function AuthDialogContent({
  mode,
  setMode,
  resetEmail,
  setResetEmail,
  resetToken,
  setResetToken,
  unverifiedEmail,
  setUnverifiedEmail,
  onAuthSuccess,
}: AuthDialogViewProps): JSX.Element | null {
  if (mode === "sign-in") {
    return (
      <SignInForm
        onSuccess={onAuthSuccess}
        onTwoFactorRequired={() => {
          setMode("2fa");
        }}
        onEmailNotVerified={(email) => {
          setUnverifiedEmail(email);
          setMode("verify-email");
        }}
        onNavigateToSignUp={() => {
          setMode("sign-up");
        }}
        onNavigateToForgotPassword={() => {
          setMode("forgot-password");
        }}
      />
    );
  }

  if (mode === "sign-up") {
    return (
      <SignUpForm
        onSuccess={onAuthSuccess}
        onEmailVerificationRequired={(email) => {
          setUnverifiedEmail(email);
          setMode("verify-email");
        }}
        onNavigateToSignIn={() => {
          setMode("sign-in");
        }}
      />
    );
  }

  if (mode === "verify-email") {
    return (
      <VerifyEmailForm
        email={unverifiedEmail}
        onNavigateToSignIn={() => {
          setMode("sign-in");
        }}
      />
    );
  }

  if (mode === "forgot-password") {
    return (
      <ForgotPasswordForm
        onSuccess={(email) => {
          setResetEmail(email);
          setMode("otp-verify");
        }}
        onNavigateToSignIn={() => {
          setMode("sign-in");
        }}
      />
    );
  }

  if (mode === "otp-verify") {
    return (
      <OtpVerifyForm
        email={resetEmail}
        type="reset-password"
        onSuccess={(code) => {
          setResetToken(code);
          setMode("reset-password");
        }}
        onNavigateToSignIn={() => {
          setMode("sign-in");
        }}
      />
    );
  }

  if (mode === "reset-password") {
    return (
      <ResetPasswordForm
        token={resetToken}
        email={resetEmail}
        onSuccess={() => {
          setMode("sign-in");
        }}
        onNavigateToSignIn={() => {
          setMode("sign-in");
        }}
      />
    );
  }

  return (
    <TwoFactorForm
      onSuccess={onAuthSuccess}
      onNavigateToSignIn={() => {
        setMode("sign-in");
      }}
    />
  );
}

export function AuthDialog({
  initialMode = "sign-in",
  onClose,
  redirectUrl = "/dashboard",
  onSuccess,
}: AuthDialogProps): JSX.Element {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [resetEmail, setResetEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [unverifiedEmail, setUnverifiedEmail] = useState("");

  const handleClose = (): void => {
    onClose?.();
  };

  const handleAuthSuccess = (): void => {
    handleClose();
    if (onSuccess) {
      onSuccess();
    } else {
      router.push(redirectUrl);
      router.refresh();
    }
  };

  return (
    <div className="flex flex-col py-1">
      <DialogPrimitive.Title className="sr-only">Authentication</DialogPrimitive.Title>
      <DialogPrimitive.Description className="sr-only">
        Sign in, create an account, or recover your password
      </DialogPrimitive.Description>

      <div className="relative overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
          >
            <AuthDialogContent
              mode={mode}
              setMode={setMode}
              resetEmail={resetEmail}
              setResetEmail={setResetEmail}
              resetToken={resetToken}
              setResetToken={setResetToken}
              unverifiedEmail={unverifiedEmail}
              setUnverifiedEmail={setUnverifiedEmail}
              onAuthSuccess={handleAuthSuccess}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
