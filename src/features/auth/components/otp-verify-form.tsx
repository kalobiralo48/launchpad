"use client";

import { AlertCircleIcon, KeyRoundIcon, Loader2Icon } from "lucide-react";
import React, { useState, type JSX } from "react";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { OtpInput } from "@/shared/components/ui/otp-input";

import { authClient } from "../client";

import { AuthHeader } from "./auth-header";

export interface OtpVerifyFormProps {
  email?: string;
  type?: "totp" | "reset-password" | "sign-in";
  onSuccess?: (code: string) => void;
  onNavigateToSignIn?: () => void;
  className?: string;
}

function OtpVerifyFooter({ onNavigateToSignIn }: { onNavigateToSignIn?: () => void }): JSX.Element | null {
  if (!onNavigateToSignIn) {
    return null;
  }
  return (
    <div className="mt-5 text-center text-xs text-muted-foreground">
      Having trouble signing in?{" "}
      <button
        type="button"
        onClick={onNavigateToSignIn}
        className="font-medium text-foreground underline-offset-4 hover:underline"
      >
        Back to Sign in
      </button>
    </div>
  );
}

async function verifyOtpSubmission({
  type,
  email,
  activeCode,
  useBackupCode,
}: {
  type: "totp" | "reset-password" | "sign-in";
  email?: string;
  activeCode: string;
  useBackupCode: boolean;
}): Promise<string | null> {
  if (type === "totp") {
    const response = useBackupCode
      ? await authClient.twoFactor.verifyBackupCode({ code: activeCode })
      : await authClient.twoFactor.verifyTotp({ code: activeCode });

    if (response.error) {
      return response.error.message ?? "Invalid verification code.";
    }
  }

  if (type === "reset-password" && email) {
    const response = await authClient.emailOtp.checkVerificationOtp({
      email,
      type: "forget-password",
      otp: activeCode,
    });

    if (response.error) {
      return response.error.message ?? "Invalid verification code.";
    }
  }

  return null;
}

export function OtpVerifyForm({
  email,
  type = "totp",
  onSuccess,
  onNavigateToSignIn,
  className,
}: OtpVerifyFormProps): JSX.Element {
  const [code, setCode] = useState("");
  const [backupCode, setBackupCode] = useState("");
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.SyntheticEvent): Promise<void> => {
    e.preventDefault();
    setServerError(null);

    const activeCode = useBackupCode ? backupCode.trim() : code.trim();
    if (!activeCode) {
      setServerError(useBackupCode ? "Backup code is required" : "6-digit code is required");
      return;
    }
    if (!useBackupCode && activeCode.length !== 6) {
      setServerError("Please enter all 6 digits of your verification code");
      return;
    }

    setIsSubmitting(true);
    try {
      const error = await verifyOtpSubmission({
        type,
        email,
        activeCode,
        useBackupCode,
      });

      if (error) {
        setIsSubmitting(false);
        setServerError(error);
        return;
      }

      setIsSubmitting(false);
      onSuccess?.(activeCode);
    } catch (err) {
      setIsSubmitting(false);
      setServerError(err instanceof Error ? err.message : "Verification failed.");
    }
  };

  const subtitle = email
    ? `We've sent a secure 6-digit code to ${email}.`
    : "Enter the 6-digit code from your authenticator app.";

  return (
    <div className={className}>
      <AuthHeader title="Enter Verification Code" description={subtitle} />

      {serverError ? (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-2.5 text-xs text-destructive">
          <AlertCircleIcon className="size-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-5">
        {useBackupCode ? (
          <div className="flex flex-col gap-1.5">
            <Input
              value={backupCode}
              onChange={(e) => {
                setBackupCode(e.target.value);
              }}
              placeholder="Enter backup code"
              autoComplete="one-time-code"
              disabled={isSubmitting}
              className="h-10 rounded-xl text-center font-mono"
            />
          </div>
        ) : (
          <div className="py-2">
            <OtpInput
              value={code}
              onChange={setCode}
              length={6}
              disabled={isSubmitting}
              hasError={Boolean(serverError)}
            />
          </div>
        )}

        <Button
          type="submit"
          disabled={isSubmitting || (!useBackupCode && code.length !== 6)}
          className="h-10.5 w-full rounded-full bg-primary font-semibold text-xs text-primary-foreground shadow-xs hover:bg-primary/90 transition-all"
        >
          {isSubmitting ? (
            <>
              <Loader2Icon className="size-4 animate-spin" />
              <span>Verifying...</span>
            </>
          ) : (
            "Continue"
          )}
        </Button>

        {type === "totp" ? (
          <button
            type="button"
            onClick={() => {
              setUseBackupCode((prev) => !prev);
              setServerError(null);
            }}
            className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <KeyRoundIcon className="size-3.5" />
            <span>{useBackupCode ? "Use 6-digit TOTP code instead" : "Try Another way (Backup Code)"}</span>
          </button>
        ) : null}
      </form>

      <OtpVerifyFooter onNavigateToSignIn={onNavigateToSignIn} />
    </div>
  );
}
