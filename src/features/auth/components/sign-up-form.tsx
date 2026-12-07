"use client";

import { useForm } from "@tanstack/react-form";
import { AlertCircleIcon, EyeIcon, EyeOffIcon, Loader2Icon } from "lucide-react";
import React, { useState, type JSX } from "react";
import { z } from "zod";

import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

import { authClient } from "../client";
import { generateUsername } from "../utils/username";

import { AuthHeader } from "./auth-header";
import { OAuthButtons } from "./oauth-buttons";

const signUpSchema = z.object({
  email: z.email({ message: "Please enter a valid email address" }),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export interface SignUpFormProps {
  onSuccess?: () => void;
  onNavigateToSignIn?: () => void;
  onEmailVerificationRequired?: (email: string) => void;
  className?: string;
  showOAuth?: boolean;
}

type SignUpFormValues = {
  email: string;
  password: string;
};

const validateEmail = (val: string): string | undefined =>
  !z.email().safeParse(val).success ? "Please enter a valid email address" : undefined;

const validatePassword = (val: string): string | undefined =>
  val.length < 8 ? "Must be at least 8 characters" : undefined;

async function submitSignUp({
  values,
  onEmailVerificationRequired,
  onSuccess,
}: {
  values: SignUpFormValues;
  onEmailVerificationRequired?: (email: string) => void;
  onSuccess?: () => void;
}): Promise<string | null> {
  const validation = signUpSchema.safeParse(values);
  if (!validation.success) {
    return validation.error.issues[0]?.message ?? "Invalid form fields";
  }

  const username = generateUsername();

  const response = await authClient.signUp.email({
    name: username,
    email: values.email,
    password: values.password,
    username,
  });

  if (response.error) {
    return response.error.message ?? "Registration failed. Please try again.";
  }

  if (onEmailVerificationRequired) {
    onEmailVerificationRequired(values.email);
    return null;
  }

  onSuccess?.();
  return null;
}

function PasswordInputField({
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
  const [show, setShow] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="sign-up-password">Password</Label>
      <div className="relative">
        <Input
          id="sign-up-password"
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
          {show ? <EyeOffIcon className="size-3.5" /> : <EyeIcon className="size-3.5" />}
        </button>
      </div>
      {error ? <p className="text-[11px] text-destructive">{error}</p> : null}
    </div>
  );
}

function SignUpSubmitButton({
  canSubmit,
  isSubmitting,
}: {
  canSubmit: boolean;
  isSubmitting: boolean;
}): JSX.Element {
  return (
    <Button
      type="submit"
      disabled={!canSubmit || isSubmitting}
      className="mt-2 h-10.5 w-full rounded-full bg-primary font-semibold text-xs text-primary-foreground shadow-xs hover:bg-primary/90 transition-all"
    >
      {isSubmitting ? (
        <>
          <Loader2Icon className="size-4 animate-spin" />
          <span>Creating Account...</span>
        </>
      ) : (
        "Sign Up"
      )}
    </Button>
  );
}

function SignUpFooter({ onNavigateToSignIn }: { onNavigateToSignIn?: () => void }): JSX.Element | null {
  if (!onNavigateToSignIn) {
    return null;
  }
  return (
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
  );
}

export function SignUpForm({
  onSuccess,
  onNavigateToSignIn,
  onEmailVerificationRequired,
  className,
  showOAuth = true,
}: SignUpFormProps): JSX.Element {
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm({
    defaultValues: { email: "", password: "" },
    onSubmit: async ({ value }) => {
      setServerError(null);
      const error = await submitSignUp({
        values: value,
        onEmailVerificationRequired,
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
        title="Create Your Account"
        description="Start your journey into a unified workspace built for modern intelligence."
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
        className="flex flex-col gap-3"
      >
        <form.Field
          name="email"
          validators={{
            onBlur: ({ value }) => validateEmail(value),
          }}
        >
          {(field) => (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="sign-up-email">Email</Label>
              <Input
                id="sign-up-email"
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

        <form.Field
          name="password"
          validators={{
            onBlur: ({ value }) => validatePassword(value),
          }}
        >
          {(field) => (
            <PasswordInputField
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
            <SignUpSubmitButton canSubmit={canSubmit} isSubmitting={isSubmitting} />
          )}
        </form.Subscribe>
      </form>

      {showOAuth ? (
        <div className="mt-2">
          <OAuthButtons callbackURL="/dashboard" onError={setServerError} />
        </div>
      ) : null}

      <SignUpFooter onNavigateToSignIn={onNavigateToSignIn} />
    </div>
  );
}
