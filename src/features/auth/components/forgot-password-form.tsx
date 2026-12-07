"use client";

import { useForm } from "@tanstack/react-form";
import { AlertCircleIcon, Loader2Icon } from "lucide-react";
import React, { useState, type JSX } from "react";
import { z } from "zod";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

import { authClient } from "../client";

import { AuthHeader } from "./auth-header";

const emailSchema = z.email({ message: "Please enter a valid email address" });

export interface ForgotPasswordFormProps {
  onSuccess?: (email: string) => void;
  onNavigateToSignIn?: () => void;
  className?: string;
}

export function ForgotPasswordForm({
  onSuccess,
  onNavigateToSignIn,
  className,
}: ForgotPasswordFormProps): JSX.Element {
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: { email: "" },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const res = emailSchema.safeParse(value.email);
      if (!res.success) {
        setServerError(res.error.issues[0]?.message ?? "Invalid email");
        return;
      }

      const response = await authClient.emailOtp.requestPasswordReset({ email: value.email });

      if (response.error) {
        setServerError(response.error.message ?? "Failed to send reset link. Please try again.");
        return;
      }

      onSuccess?.(value.email);
    },
  });

  return (
    <div className={className}>
      <AuthHeader
        title="Forgot Password"
        description="Enter your email and we'll send a link to reset your password."
      />

      {serverError ? (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-2.5 text-xs text-destructive">
          <AlertCircleIcon className="size-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          void form.handleSubmit();
        }}
        className="flex flex-col gap-3.5"
      >
        <form.Field
          name="email"
          validators={{
            onBlur: ({ value }) => {
              const res = emailSchema.safeParse(value);
              return !res.success ? "Please enter a valid email address" : undefined;
            },
          }}
        >
          {(field) => (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="forgot-email">Email</Label>
              <Input
                id="forgot-email"
                type="email"
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => {
                  field.handleChange(e.target.value);
                }}
                placeholder="Enter your email"
                autoComplete="email"
                disabled={form.state.isSubmitting}
                aria-invalid={Boolean(field.state.meta.errors[0])}
                className="h-10 rounded-xl"
              />
              {field.state.meta.errors[0] ? (
                <p className="text-[11px] text-destructive">{field.state.meta.errors[0]}</p>
              ) : null}
            </div>
          )}
        </form.Field>

        <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
          {([canSubmit, isSubmitting]) => (
            <Button
              type="submit"
              disabled={!canSubmit || isSubmitting}
              className="mt-2 h-10.5 w-full rounded-full bg-primary font-semibold text-xs text-primary-foreground shadow-xs hover:bg-primary/90 transition-all"
            >
              {isSubmitting ? (
                <>
                  <Loader2Icon className="size-4 animate-spin" />
                  <span>Sending OTP...</span>
                </>
              ) : (
                "Send OTP"
              )}
            </Button>
          )}
        </form.Subscribe>
      </form>

      {onNavigateToSignIn ? (
        <div className="mt-5 text-center text-xs text-muted-foreground">
          Already have an account?{" "}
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
