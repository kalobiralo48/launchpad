"use client";

import { useForm } from "@tanstack/react-form";
import { AlertCircleIcon, EyeIcon, EyeOffIcon, Loader2Icon } from "lucide-react";
import React, { useState, type JSX } from "react";
import { z } from "zod";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

import { authClient } from "../client";

import { AuthHeader } from "./auth-header";

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export interface ResetPasswordFormProps {
  token?: string;
  email?: string;
  onSuccess?: () => void;
  onNavigateToSignIn?: () => void;
  className?: string;
}

function PasswordInputWithToggle({
  id,
  label,
  value,
  onBlur,
  onChange,
  disabled,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onBlur: () => void;
  onChange: (val: string) => void;
  disabled: boolean;
  error?: string;
}): JSX.Element {
  const [show, setShow] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onBlur={onBlur}
          onChange={(e) => {
            onChange(e.target.value);
          }}
          placeholder="••••••••"
          autoComplete="new-password"
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className="h-10 rounded-xl pr-9"
        />
        <button
          type="button"
          aria-label={show ? "Hide password" : "Show password"}
          onClick={() => {
            setShow((prev) => !prev);
          }}
          className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
        >
          {show ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
        </button>
      </div>
      {error ? <p className="text-[11px] text-destructive">{error}</p> : null}
    </div>
  );
}

function ResetPasswordFooter({ onNavigateToSignIn }: { onNavigateToSignIn?: () => void }): JSX.Element | null {
  if (!onNavigateToSignIn) {
    return null;
  }
  return (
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
  );
}

async function performResetPassword({
  email,
  token,
  password,
}: {
  email?: string;
  token: string;
  password: string;
}): Promise<string | null> {
  const response = email
    ? await authClient.emailOtp.resetPassword({
        email,
        otp: token,
        password,
      })
    : await authClient.resetPassword({
        newPassword: password,
        token,
      });

  if (response.error) {
    return response.error.message ?? "Failed to reset password. Please try again.";
  }

  return null;
}

export function ResetPasswordForm({
  token = "",
  email,
  onSuccess,
  onNavigateToSignIn,
  className,
}: ResetPasswordFormProps): JSX.Element {
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: { password: "", confirmPassword: "" },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const validation = resetPasswordSchema.safeParse(value);
      if (!validation.success) {
        setServerError(validation.error.issues[0]?.message ?? "Invalid password fields");
        return;
      }

      const error = await performResetPassword({
        email,
        token,
        password: value.password,
      });

      if (error) {
        setServerError(error);
        return;
      }

      onSuccess?.();
    },
  });

  return (
    <div className={className}>
      <AuthHeader
        title="Set a New Password"
        description="Enter your new password below to regain access to your account."
      />

      {serverError ? (
        <div className="mb-4 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-2.5 text-xs text-destructive">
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
          name="password"
          validators={{
            onBlur: ({ value }) => (value.length < 8 ? "Must be at least 8 characters" : undefined),
          }}
        >
          {(field) => (
            <PasswordInputWithToggle
              id="new-password"
              label="New Password"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
              disabled={form.state.isSubmitting}
              error={field.state.meta.errors[0]}
            />
          )}
        </form.Field>

        <form.Field
          name="confirmPassword"
          validators={{
            onBlur: ({ value, fieldApi }) => {
              const pwd = fieldApi.form.getFieldValue("password");
              return pwd !== value ? "Passwords do not match" : undefined;
            },
          }}
        >
          {(field) => (
            <PasswordInputWithToggle
              id="confirm-new-password"
              label="Confirm Password"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
              disabled={form.state.isSubmitting}
              error={field.state.meta.errors[0]}
            />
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
                  <span>Resetting Password...</span>
                </>
              ) : (
                "Reset Password"
              )}
            </Button>
          )}
        </form.Subscribe>
      </form>

      <ResetPasswordFooter onNavigateToSignIn={onNavigateToSignIn} />
    </div>
  );
}
