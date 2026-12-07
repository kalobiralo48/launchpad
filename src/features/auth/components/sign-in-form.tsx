"use client";

import { useForm } from "@tanstack/react-form";
import { AlertCircleIcon, EyeIcon, EyeOffIcon, FingerprintIcon, Loader2Icon } from "lucide-react";
import React, { useState, type JSX } from "react";
import { z } from "zod";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

import { authClient } from "../client";

import { AuthHeader } from "./auth-header";
import { OAuthButtons } from "./oauth-buttons";

const signInSchema = z.object({
  identifier: z.string().min(1, "Email or username is required"),
  password: z.string().min(1, "Password is required"),
});

export interface SignInFormProps {
  onSuccess?: () => void;
  onTwoFactorRequired?: () => void;
  onEmailNotVerified?: (email: string) => void;
  onNavigateToSignUp?: () => void;
  onNavigateToForgotPassword?: () => void;
  className?: string;
  showOAuth?: boolean;
}

type SignInFormValues = {
  identifier: string;
  password: string;
};

function isTwoFactorRequired(data: unknown): boolean {
  if (typeof data !== "object" || data === null) {
    return false;
  }
  return "twoFactorRedirect" in data && Boolean(data.twoFactorRedirect);
}

function isEmailNotVerified(error: { message?: string; code?: string }): boolean {
  const errorMsg = error.message?.toLowerCase() ?? "";
  return errorMsg.includes("not verified") || error.code === "EMAIL_NOT_VERIFIED";
}

async function submitSignIn({
  values,
  onTwoFactorRequired,
  onEmailNotVerified,
  onSuccess,
}: {
  values: SignInFormValues;
  onTwoFactorRequired?: () => void;
  onEmailNotVerified?: (email: string) => void;
  onSuccess?: () => void;
}): Promise<string | null> {
  const validation = signInSchema.safeParse(values);
  if (!validation.success) {
    return validation.error.issues[0]?.message ?? "Invalid form fields";
  }

  const isEmail = values.identifier.includes("@");
  const response = isEmail
    ? await authClient.signIn.email({ email: values.identifier, password: values.password })
    : await authClient.signIn.username({ username: values.identifier, password: values.password });

  if (response.error) {
    if (isEmail && isEmailNotVerified(response.error)) {
      onEmailNotVerified?.(values.identifier);
      return null;
    }
    return response.error.message ?? "Invalid credentials. Please try again.";
  }

  if (isTwoFactorRequired(response.data)) {
    onTwoFactorRequired?.();
    return null;
  }

  onSuccess?.();
  return null;
}

function PasswordInputGroup({
  value,
  onBlur,
  onChange,
  disabled,
  error,
  onNavigateToForgotPassword,
}: {
  value: string;
  onBlur: () => void;
  onChange: (val: string) => void;
  disabled: boolean;
  error?: string;
  onNavigateToForgotPassword?: () => void;
}): JSX.Element {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <Label htmlFor="sign-in-password">Password</Label>
        {onNavigateToForgotPassword ? (
          <button
            type="button"
            onClick={onNavigateToForgotPassword}
            className="text-[11px] text-muted-foreground transition-colors hover:text-foreground"
          >
            Forgot password?
          </button>
        ) : null}
      </div>
      <div className="relative">
        <Input
          id="sign-in-password"
          type={showPassword ? "text" : "password"}
          value={value}
          onBlur={onBlur}
          onChange={(e) => {
            onChange(e.target.value);
          }}
          placeholder="••••••••"
          autoComplete="current-password"
          disabled={disabled}
          aria-invalid={Boolean(error)}
          className="h-10 rounded-xl pr-9"
        />
        <button
          type="button"
          aria-label={showPassword ? "Hide password" : "Show password"}
          onClick={() => {
            setShowPassword((prev) => !prev);
          }}
          className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
        >
          {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
        </button>
      </div>
      {error ? <p className="text-[11px] text-destructive">{error}</p> : null}
    </div>
  );
}

function SignInActionButtons({
  isSubmitting,
  canSubmit,
  isPasskeyLoading,
  onPasskeySignIn,
}: {
  isSubmitting: boolean;
  canSubmit: boolean;
  isPasskeyLoading: boolean;
  onPasskeySignIn: () => void;
}): JSX.Element {
  return (
    <div className="mt-1 flex flex-col gap-2">
      <Button
        type="submit"
        disabled={!canSubmit || isSubmitting}
        className="h-10.5 w-full rounded-full bg-primary font-semibold text-xs text-primary-foreground shadow-xs hover:bg-primary/90 transition-all"
      >
        {isSubmitting ? (
          <>
            <Loader2Icon className="size-4 animate-spin" />
            <span>Signing In...</span>
          </>
        ) : (
          "Sign In"
        )}
      </Button>

      <Button
        type="button"
        variant="ghost"
        disabled={isSubmitting || isPasskeyLoading}
        onClick={onPasskeySignIn}
        className="h-9 w-full justify-center gap-1.5 rounded-full text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground"
      >
        {isPasskeyLoading ? (
          <Loader2Icon className="size-3.5 animate-spin" />
        ) : (
          <FingerprintIcon className="size-3.5" />
        )}
        <span>Sign In with Passkey</span>
      </Button>
    </div>
  );
}

function SignInServerError({ error }: { error: string | null }): JSX.Element | null {
  if (!error) {
    return null;
  }
  return (
    <div className="mb-4 flex items-center gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-2.5 text-xs text-destructive">
      <AlertCircleIcon className="size-4 shrink-0" />
      <span>{error}</span>
    </div>
  );
}

function SignInFooter({ onNavigateToSignUp }: { onNavigateToSignUp?: () => void }): JSX.Element | null {
  if (!onNavigateToSignUp) {
    return null;
  }
  return (
    <div className="mt-5 text-center text-xs text-muted-foreground">
      Don&apos;t have an account?{" "}
      <button
        type="button"
        onClick={onNavigateToSignUp}
        className="font-medium text-foreground underline-offset-4 hover:underline"
      >
        Sign up
      </button>
    </div>
  );
}

function SignInEmailInputGroup({
  value,
  onBlur,
  onChange,
  disabled,
  error,
}: {
  value: string;
  onBlur: () => void;
  onChange: (val: string) => void;
  disabled: boolean;
  error?: string;
}): JSX.Element {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="sign-in-identifier">Email</Label>
      <Input
        id="sign-in-identifier"
        name="identifier"
        value={value}
        onBlur={onBlur}
        onChange={(e) => {
          onChange(e.target.value);
        }}
        placeholder="Enter your email"
        autoComplete="email"
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className="h-10 rounded-xl"
      />
      {error ? <p className="text-[11px] text-destructive">{error}</p> : null}
    </div>
  );
}

async function performPasskeySignIn({
  onSuccess,
  setIsPasskeyLoading,
  setServerError,
}: {
  onSuccess?: () => void;
  setIsPasskeyLoading: (loading: boolean) => void;
  setServerError: (error: string | null) => void;
}): Promise<void> {
  setIsPasskeyLoading(true);
  setServerError(null);
  try {
    const res = await authClient.signIn.passkey();
    setIsPasskeyLoading(false);
    if (res.error) {
      setServerError(res.error.message ?? "Passkey authentication failed.");
      return;
    }
    onSuccess?.();
  } catch (err) {
    setIsPasskeyLoading(false);
    setServerError(err instanceof Error ? err.message : "Passkey sign-in failed.");
  }
}

export function SignInForm({
  onSuccess,
  onTwoFactorRequired,
  onEmailNotVerified,
  onNavigateToSignUp,
  onNavigateToForgotPassword,
  className,
  showOAuth = true,
}: SignInFormProps): JSX.Element {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPasskeyLoading, setIsPasskeyLoading] = useState(false);

  const form = useForm({
    defaultValues: { identifier: "", password: "" },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const error = await submitSignIn({
        values: value,
        onTwoFactorRequired,
        onEmailNotVerified,
        onSuccess,
      });
      if (error) {
        setServerError(error);
      }
    },
  });

  return (
    <div className={className}>
      <AuthHeader
        title="Get started with StarterKit"
        description="Manage your projects, track performance, and streamline operations all in one place."
      />

      <SignInServerError error={serverError} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          void form.handleSubmit();
        }}
        className="flex flex-col gap-3.5"
      >
        <form.Field
          name="identifier"
          validators={{
            onBlur: ({ value }) => (!value.trim() ? "Email is required" : undefined),
          }}
        >
          {(field) => (
            <SignInEmailInputGroup
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
              disabled={form.state.isSubmitting}
              error={field.state.meta.errors[0]}
            />
          )}
        </form.Field>

        <form.Field
          name="password"
          validators={{
            onBlur: ({ value }) => (!value ? "Password is required" : undefined),
          }}
        >
          {(field) => (
            <PasswordInputGroup
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={field.handleChange}
              disabled={form.state.isSubmitting}
              error={field.state.meta.errors[0]}
              onNavigateToForgotPassword={onNavigateToForgotPassword}
            />
          )}
        </form.Field>

        <form.Subscribe selector={(state) => [state.canSubmit, state.isSubmitting]}>
          {([canSubmit, isSubmitting]) => (
            <SignInActionButtons
              isSubmitting={isSubmitting}
              canSubmit={canSubmit}
              isPasskeyLoading={isPasskeyLoading}
              onPasskeySignIn={() => {
                void performPasskeySignIn({
                  onSuccess,
                  setIsPasskeyLoading,
                  setServerError,
                });
              }}
            />
          )}
        </form.Subscribe>
      </form>

      {showOAuth ? (
        <div className="mt-2">
          <OAuthButtons callbackURL="/dashboard" onError={setServerError} />
        </div>
      ) : null}

      <SignInFooter onNavigateToSignUp={onNavigateToSignUp} />
    </div>
  );
}
