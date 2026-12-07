"use client";

import { ArrowLeft, Check, KeyRound, Loader2, Mail, ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type JSX, type SyntheticEvent } from "react";

import { authClient, syncAuthClientSession } from "@/features/auth/client";
import { Badge } from "@/shared/components/ui/badge";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { cn } from "@/shared/lib/utils";

import {
  sendVerificationOtpAction,
  setAccountPasswordAction,
} from "../services/profile-actions";

interface ProfilePasswordViewProps {
  user: {
    email: string;
    name?: string | null;
  };
  hasPassword?: boolean;
  inline?: boolean;
}

interface PasswordSetFormProps {
  otp: string;
  setOtp: (val: string) => void;
  onResendOtp: () => void;
  onSubmit: (e: SyntheticEvent) => void;
  newPassword: string;
  setNewPassword: (val: string) => void;
  confirmPassword: string;
  setConfirmPassword: (val: string) => void;
  isLoading: boolean;
}

function PasswordSetForm({
  otp,
  setOtp,
  onResendOtp,
  onSubmit,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  isLoading,
}: PasswordSetFormProps): JSX.Element {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="set-email-otp">6-Digit Verification Code</Label>
          <button
            type="button"
            onClick={onResendOtp}
            disabled={isLoading}
            className="text-xs text-primary hover:underline"
          >
            Resend Code
          </button>
        </div>
        <Input
          id="set-email-otp"
          type="text"
          maxLength={6}
          value={otp}
          onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); }}
          placeholder="123456"
          className="font-mono text-center tracking-widest text-lg"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="set-new-pwd">New Password</Label>
        <Input
          id="set-new-pwd"
          type="password"
          value={newPassword}
          onChange={(e) => { setNewPassword(e.target.value); }}
          placeholder="Minimum 8 characters"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="set-confirm-pwd">Confirm New Password</Label>
        <Input
          id="set-confirm-pwd"
          type="password"
          value={confirmPassword}
          onChange={(e) => { setConfirmPassword(e.target.value); }}
          placeholder="••••••••"
          required
        />
      </div>

      <Button type="submit" size="sm" disabled={isLoading || otp.length !== 6 || newPassword.length < 8}>
        {isLoading ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Check className="mr-1.5 h-3.5 w-3.5" />}
        Set Password
      </Button>
    </form>
  );
}

function PasswordSetFlow({
  email,
  onCreated,
}: {
  email: string;
  onCreated?: () => void;
}): JSX.Element {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "set" | "done">("request");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSendOtp(): Promise<void> {
    setError(null);
    setIsLoading(true);
    try {
      const res = await sendVerificationOtpAction();
      if (!res.success) {
        setError(res.error);
      } else {
        setStep("set");
      }
    } catch {
      setError("Failed to send verification code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSavePassword(e: SyntheticEvent): Promise<void> {
    e.preventDefault();
    setError(null);

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await setAccountPasswordAction({ newPassword, otp });
      if (!res.success) {
        setError(res.error);
      } else {
        setStep("done");
        onCreated?.();
        router.refresh();
      }
    } catch {
      setError("Failed to save password. Please check your verification code.");
    } finally {
      setIsLoading(false);
    }
  }

  if (step === "done") {
    return (
      <div className="space-y-4 max-w-md">
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-foreground">
          <p className="font-semibold text-emerald-600 dark:text-emerald-400">
            Password created successfully!
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            You can now sign in using your email address and password.
          </p>
        </div>
        <Link href="/dashboard/profile" className={cn(buttonVariants({ size: "sm" }))}>
          Done, Back to Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-md">
      {error && <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

      {step === "request" ? (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            To set an account password for social login, verify your email address (<strong>{email}</strong>).
          </p>
          <Button type="button" size="sm" onClick={() => { void handleSendOtp(); }} disabled={isLoading} className="gap-1.5">
            {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
            Send Verification Code to My Email
          </Button>
        </div>
      ) : (
        <PasswordSetForm
          otp={otp}
          setOtp={setOtp}
          onResendOtp={() => { void handleSendOtp(); }}
          onSubmit={(e) => { void handleSavePassword(e); }}
          newPassword={newPassword}
          setNewPassword={setNewPassword}
          confirmPassword={confirmPassword}
          setConfirmPassword={setConfirmPassword}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}

function PasswordFieldFeedback({
  message,
}: {
  message: { type: "success" | "error"; text: string } | null;
}): JSX.Element | null {
  if (!message) return null;
  return (
    <div
      className={cn(
        "rounded-lg p-3 text-sm",
        message.type === "success"
          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "bg-destructive/10 text-destructive",
      )}
    >
      {message.text}
    </div>
  );
}

function ExistingPasswordForm({ email }: { email: string }): JSX.Element {
  const router = useRouter();
  const [mode, setMode] = useState<"password" | "otp">("password");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handlePasswordChange(e: SyntheticEvent): Promise<void> {
    e.preventDefault();
    setMessage(null);

    if (newPassword.length < 8) {
      setMessage({ type: "error", text: "New password must be at least 8 characters long." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match." });
      return;
    }

    setIsLoading(true);
    try {
      const res = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      });

      if (res.error) {
        setMessage({ type: "error", text: res.error.message ?? "Failed to change password." });
      } else {
        setMessage({ type: "success", text: "Password changed successfully!" });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        await syncAuthClientSession();
        router.refresh();
      }
    } catch {
      setMessage({ type: "error", text: "An unexpected error occurred." });
    } finally {
      setIsLoading(false);
    }
  }

  if (mode === "otp") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b">
          <span className="text-xs text-muted-foreground">Verifying via Email OTP</span>
          <Button type="button" variant="ghost" size="sm" onClick={() => { setMode("password"); }} className="text-xs h-7">
            Use Current Password instead
          </Button>
        </div>
        <PasswordSetFlow email={email} />
      </div>
    );
  }

  return (
    <form onSubmit={(e) => { void handlePasswordChange(e); }} className="space-y-4 max-w-md">
      <PasswordFieldFeedback message={message} />

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="curr-pass">Current Password</Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => { setMode("otp"); }}
            className="text-xs h-6 px-1.5 text-primary hover:text-primary/80"
          >
            Forgot? Verify with Email OTP
          </Button>
        </div>
        <Input
          id="curr-pass"
          type="password"
          value={currentPassword}
          onChange={(e) => { setCurrentPassword(e.target.value); }}
          placeholder="••••••••"
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="change-new-pass">New Password</Label>
          <Input
            id="change-new-pass"
            type="password"
            value={newPassword}
            onChange={(e) => { setNewPassword(e.target.value); }}
            placeholder="••••••••"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="change-confirm-pass">Confirm Password</Label>
          <Input
            id="change-confirm-pass"
            type="password"
            value={confirmPassword}
            onChange={(e) => { setConfirmPassword(e.target.value); }}
            placeholder="••••••••"
            required
          />
        </div>
      </div>

      <div className="pt-2">
        <Button type="submit" size="sm" disabled={isLoading || newPassword.length < 8}>
          {isLoading ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Check className="mr-1.5 h-3.5 w-3.5" />}
          Update Password
        </Button>
      </div>
    </form>
  );
}

function PasswordCreatedBanner({
  onDismiss,
}: {
  onDismiss: () => void;
}): JSX.Element {
  return (
    <div className="max-w-md space-y-4">
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-foreground">
        <p className="font-semibold text-emerald-600 dark:text-emerald-400">
          Password created successfully!
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          You can now sign in using your email address and password.
        </p>
      </div>
      <Button type="button" size="sm" onClick={onDismiss}>
        Continue to Password Settings
      </Button>
    </div>
  );
}

function resolvePasswordBody({
  justCreated,
  hasPassword,
  email,
  onDismissCreated,
  onCreated,
}: {
  justCreated: boolean;
  hasPassword?: boolean;
  email: string;
  onDismissCreated: () => void;
  onCreated: () => void;
}): JSX.Element {
  if (justCreated) {
    return <PasswordCreatedBanner onDismiss={onDismissCreated} />;
  }
  if (hasPassword) {
    return <ExistingPasswordForm email={email} />;
  }
  return <PasswordSetFlow email={email} onCreated={onCreated} />;
}

export function ProfilePasswordView({
  user,
  hasPassword,
  inline = false,
}: ProfilePasswordViewProps): JSX.Element {
  const [justCreated, setJustCreated] = useState(false);

  const body = resolvePasswordBody({
    justCreated,
    hasPassword,
    email: user.email,
    onDismissCreated: () => { setJustCreated(false); },
    onCreated: () => { setJustCreated(true); },
  });

  if (inline) {
    return <div className="pt-2 pb-1">{body}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard/profile"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1.5 text-muted-foreground")}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Profile
        </Link>
      </div>

      <Card className="border-border/60 bg-card shadow-sm">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="text-xl font-bold flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-primary" />
                {hasPassword ? "Change Password" : "Set Account Password"}
              </CardTitle>
              <CardDescription>
                {hasPassword
                  ? "Update your existing account password or verify via email OTP if forgotten."
                  : "Your account was registered with social login. Verify your email to set a password."}
              </CardDescription>
            </div>

            {hasPassword ? (
              <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-0">
                <ShieldCheck className="mr-1 h-3.5 w-3.5" /> Configured
              </Badge>
            ) : (
              <Badge variant="secondary" className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-0">
                <ShieldAlert className="mr-1 h-3.5 w-3.5" /> No Password Set
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent>{body}</CardContent>
      </Card>
    </div>
  );
}
