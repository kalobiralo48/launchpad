"use client";

import { AlertCircleIcon, KeyRoundIcon, Loader2Icon } from "lucide-react";
import React, { useState, type JSX } from "react";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { OtpInput } from "@/shared/components/ui/otp-input";

import { authClient } from "../client";

import { AuthHeader } from "./auth-header";

export interface TwoFactorFormProps {
  onSuccess?: () => void;
  onNavigateToSignIn?: () => void;
  className?: string;
}

export function TwoFactorForm({
  onSuccess,
  onNavigateToSignIn,
  className,
}: TwoFactorFormProps): JSX.Element {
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
      setServerError("Please enter all 6 digits of your code");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = useBackupCode
        ? await authClient.twoFactor.verifyBackupCode({ code: activeCode })
        : await authClient.twoFactor.verifyTotp({ code: activeCode });

      setIsSubmitting(false);

      if (response.error) {
        setServerError(response.error.message ?? "Invalid verification code.");
        return;
      }

      onSuccess?.();
    } catch (err) {
      setIsSubmitting(false);
      setServerError(err instanceof Error ? err.message : "Verification failed.");
    }
  };

  return (
    <div className={className}>
      <AuthHeader
        title="Two-Factor Verification"
        description={
          useBackupCode
            ? "Enter one of your saved backup recovery codes."
            : "Enter the 6-digit code from your authenticator app."
        }
      />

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
              placeholder="Enter backup recovery code"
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
            "Verify Code"
          )}
        </Button>

        <button
          type="button"
          onClick={() => {
            setUseBackupCode((prev) => !prev);
            setServerError(null);
          }}
          className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <KeyRoundIcon className="size-3.5" />
          <span>{useBackupCode ? "Use Authenticator App (TOTP)" : "Use a backup code instead"}</span>
        </button>
      </form>

      {onNavigateToSignIn ? (
        <div className="mt-5 text-center text-xs text-muted-foreground">
          Back to{" "}
          <button
            type="button"
            onClick={onNavigateToSignIn}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Sign in
          </button>
        </div>
      ) : null}
    </div>
  );
}
