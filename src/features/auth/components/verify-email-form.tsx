"use client";

import { CheckCircle2Icon, Loader2Icon, MailIcon, TriangleAlertIcon } from "lucide-react";
import React, { useEffect, useState, type JSX } from "react";

import { Button } from "@/shared/components/ui/button";

import { authClient } from "../client";

import { AuthHeader } from "./auth-header";

export interface VerifyEmailFormProps {
  email: string;
  onNavigateToSignIn?: () => void;
  className?: string;
}

function VerifyEmailIllustration({ email }: { email: string }): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center py-2">
      <div className="flex size-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary shadow-xs">
        <MailIcon className="size-6 text-primary" />
      </div>
      <p className="mt-3 text-center text-xs font-medium text-foreground">
        {email || "your email address"}
      </p>
    </div>
  );
}

function VerifyEmailFeedback({
  status,
  error,
}: {
  status: string | null;
  error: string | null;
}): JSX.Element | null {
  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-2.5 text-xs text-destructive">
        <TriangleAlertIcon className="size-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (status) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-600 dark:text-emerald-400">
        <CheckCircle2Icon className="size-4 shrink-0" />
        <span>{status}</span>
      </div>
    );
  }

  return null;
}

function VerifyEmailFooter({
  onNavigateToSignIn,
}: {
  onNavigateToSignIn?: () => void;
}): JSX.Element | null {
  if (!onNavigateToSignIn) {
    return null;
  }
  return (
    <div className="mt-5 text-center text-xs text-muted-foreground">
      Entered the wrong address?{" "}
      <button
        type="button"
        onClick={onNavigateToSignIn}
        className="font-medium text-foreground underline-offset-4 hover:underline"
      >
        Sign in with another account
      </button>
    </div>
  );
}

function VerifyEmailButtonContent({
  isSending,
  cooldown,
}: {
  isSending: boolean;
  cooldown: number;
}): JSX.Element {
  if (isSending) {
    return (
      <>
        <Loader2Icon className="size-4 animate-spin" />
        <span>Sending link...</span>
      </>
    );
  }

  if (cooldown > 0) {
    return <span>Resend in {cooldown}s</span>;
  }

  return <span>Resend Verification Link</span>;
}

export function VerifyEmailForm({
  email,
  onNavigateToSignIn,
  className,
}: VerifyEmailFormProps): JSX.Element {
  const [cooldown, setCooldown] = useState(0);
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) {
      return;
    }
    const interval = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => {
      clearInterval(interval);
    };
  }, [cooldown]);

  const handleResend = async (): Promise<void> => {
    if (!email || isSending || cooldown > 0) {
      return;
    }
    setIsSending(true);
    setStatus(null);
    setError(null);

    try {
      const response = await authClient.sendVerificationEmail({
        email,
        callbackURL:
          typeof window !== "undefined"
            ? `${window.location.origin}/onboarding`
            : "/onboarding",
      });

      if (response.error) {
        setError(response.error.message ?? "Failed to resend verification email.");
      } else {
        setStatus("Verification email sent! Check your inbox.");
        setCooldown(60);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send verification email.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className={className}>
      <AuthHeader
        title="Verify your email"
        description="We've sent a verification link to your email. Click the link inside to activate your account."
      />

      <div className="flex flex-col gap-4">
        <VerifyEmailIllustration email={email} />

        <VerifyEmailFeedback status={status} error={error} />

        <Button
          type="button"
          disabled={isSending || cooldown > 0}
          onClick={() => {
            void handleResend();
          }}
          className="h-10.5 w-full rounded-full bg-primary font-semibold text-xs text-primary-foreground shadow-xs hover:bg-primary/90 transition-all disabled:opacity-50"
        >
          <VerifyEmailButtonContent isSending={isSending} cooldown={cooldown} />
        </Button>
      </div>

      <VerifyEmailFooter onNavigateToSignIn={onNavigateToSignIn} />
    </div>
  );
}
