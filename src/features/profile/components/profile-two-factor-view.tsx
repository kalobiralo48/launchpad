"use client";

import { ArrowLeft, Check, Copy, KeyRound, Loader2, Mail, ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useOptimistic, useState, type JSX } from "react";

import { authClient, syncAuthClientSession } from "@/features/auth/client";
import { Badge } from "@/shared/components/ui/badge";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { cn } from "@/shared/lib/utils";

import { sendVerificationOtpAction, verifyOtpAction } from "../services/profile-actions";

const FAILED_TO_DISABLE_2FA = "Failed to disable 2FA";
const FAILED_TO_START_2FA = "Failed to start 2FA setup";

interface TwoFactorPasswordAuthProps {
  label: string;
  submitLabel: string;
  onSubmit: (password: string) => Promise<void>;
  isLoading: boolean;
  onSwitchToOtp?: () => void;
}

function TwoFactorPasswordAuth({
  label,
  submitLabel,
  onSubmit,
  isLoading,
  onSwitchToOtp,
}: TwoFactorPasswordAuthProps): JSX.Element {
  const [password, setPassword] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void onSubmit(password);
      }}
      className="space-y-3"
    >
      <div className="flex items-center justify-between">
        <Label htmlFor="twofactor-password">{label}</Label>
        {onSwitchToOtp ? (
          <button
            type="button"
            onClick={onSwitchToOtp}
            className="text-xs text-primary hover:underline"
          >
            Verify with Email OTP instead
          </button>
        ) : null}
      </div>
      <div className="flex gap-2">
        <Input
          id="twofactor-password"
          type="password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); }}
          placeholder="••••••••"
          required
        />
        <Button
          type="submit"
          size="sm"
          disabled={isLoading || !password}
          className="shrink-0"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : submitLabel}
        </Button>
      </div>
    </form>
  );
}

interface TwoFactorOtpAuthProps {
  email: string;
  submitLabel: string;
  onSubmit: (otp: string) => Promise<void>;
  isLoading: boolean;
  onSwitchToPassword?: () => void;
}

function TwoFactorOtpAuth({
  email,
  submitLabel,
  onSubmit,
  isLoading,
  onSwitchToPassword,
}: TwoFactorOtpAuthProps): JSX.Element {
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSend(): Promise<void> {
    setError(null);
    setIsSending(true);
    try {
      const res = await sendVerificationOtpAction();
      if (!res.success) {
        setError(res.error);
      } else {
        setOtpSent(true);
      }
    } catch {
      setError("Failed to send verification code.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label htmlFor="twofactor-email-otp">Verify with Email OTP</Label>
        {onSwitchToPassword ? (
          <button
            type="button"
            onClick={onSwitchToPassword}
            className="text-xs text-primary hover:underline"
          >
            Use Password instead
          </button>
        ) : null}
      </div>

      {error ? <div className="rounded-lg bg-destructive/10 p-2 text-xs text-destructive">{error}</div> : null}

      {!otpSent ? (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            We will send a 6-digit confirmation code to <strong>{email}</strong>.
          </p>
          <Button
            type="button"
            size="sm"
            onClick={() => { void handleSend(); }}
            disabled={isSending}
            className="gap-1.5"
          >
            {isSending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Mail className="h-3.5 w-3.5" />}
            Send Verification Code
          </Button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmit(otp);
          }}
          className="space-y-2"
        >
          <div className="flex gap-2">
            <Input
              id="twofactor-email-otp"
              type="text"
              maxLength={6}
              value={otp}
              onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); }}
              placeholder="123456"
              className="font-mono text-center tracking-widest text-base"
              required
            />
            <Button
              type="submit"
              size="sm"
              disabled={isLoading || otp.length !== 6}
              className="shrink-0"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : submitLabel}
            </Button>
          </div>
          <button
            type="button"
            onClick={() => { void handleSend(); }}
            disabled={isSending}
            className="text-xs text-primary hover:underline"
          >
            Resend Code
          </button>
        </form>
      )}
    </div>
  );
}

function TotpCodeVerifyForm({
  totpURI,
  onVerify,
  isLoading,
}: {
  totpURI: string;
  onVerify: (code: string) => Promise<void>;
  isLoading: boolean;
}): JSX.Element {
  const [code, setCode] = useState("");

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>1. Add this secret in your Authenticator App</Label>
        <div className="rounded-lg bg-muted p-3 font-mono text-xs break-all select-all">{totpURI}</div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void onVerify(code);
        }}
        className="space-y-3"
      >
        <Label htmlFor="authenticator-code">2. Enter 6-digit authenticator code</Label>
        <Input
          id="authenticator-code"
          type="text"
          maxLength={6}
          value={code}
          onChange={(e) => { setCode(e.target.value.replace(/\D/g, "")); }}
          placeholder="123456"
          className="font-mono text-center tracking-widest text-lg"
          required
        />
        <Button type="submit" size="sm" disabled={isLoading || code.length !== 6}>
          {isLoading ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Check className="mr-1.5 h-3.5 w-3.5" />}
          Verify & Activate
        </Button>
      </form>
    </div>
  );
}

function BackupCodesDisplay({
  codes,
  onDone,
}: {
  codes: string[];
  onDone?: () => void;
}): JSX.Element {
  const [copied, setCopied] = useState(false);

  async function handleCopy(): Promise<void> {
    await navigator.clipboard.writeText(codes.join("\n"));
    setCopied(true);
    setTimeout(() => { setCopied(false); }, 2000);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border/80 bg-muted/40 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-foreground">Save your recovery backup codes</h4>
          <Button type="button" variant="ghost" size="sm" onClick={() => { void handleCopy(); }} className="h-8 gap-1 text-xs">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy Codes"}
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-2 font-mono text-xs text-muted-foreground">
          {codes.map((code) => (
            <span key={code} className="bg-background rounded p-1.5 text-center border">{code}</span>
          ))}
        </div>
      </div>
      {onDone ? (
        <Button type="button" size="sm" onClick={onDone}>
          Done
        </Button>
      ) : (
        <Link href="/dashboard/profile" className={cn(buttonVariants({ size: "sm" }))}>
          Done, Back to Profile
        </Link>
      )}
    </div>
  );
}

interface TwoFactorActiveProps {
  email: string;
  hasPassword?: boolean;
  onDisabled: () => void;
}

function TwoFactorActive({ email, hasPassword, onDisabled }: TwoFactorActiveProps): JSX.Element {
  const [mode, setMode] = useState<"password" | "otp">(hasPassword ? "password" : "otp");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDisableWithPassword(password: string): Promise<void> {
    setError(null);
    setIsLoading(true);
    try {
      const res = await authClient.twoFactor.disable({ password });
      if (res.error) {
        setError(res.error.message ?? FAILED_TO_DISABLE_2FA);
      } else {
        onDisabled();
      }
    } catch {
      setError(FAILED_TO_DISABLE_2FA);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleDisableWithOtp(otp: string): Promise<void> {
    setError(null);
    setIsLoading(true);
    try {
      const verifyRes = await verifyOtpAction({ otp });
      if (!verifyRes.success) {
        setError(verifyRes.error);
        setIsLoading(false);
        return;
      }
      const res = await authClient.twoFactor.disable({});
      if (res.error) {
        setError(res.error.message ?? FAILED_TO_DISABLE_2FA);
      } else {
        onDisabled();
      }
    } catch {
      setError(FAILED_TO_DISABLE_2FA);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-4 max-w-lg">
      {error ? <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div> : null}
      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-foreground">
        <p className="font-semibold text-emerald-600 dark:text-emerald-400">
          Two-factor authentication is currently active.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Your account is secured with time-based passcodes from your authenticator app.
        </p>
      </div>

      <div className="pt-2">
        {mode === "password" ? (
          <TwoFactorPasswordAuth
            label="Enter password to disable 2FA"
            submitLabel="Disable 2FA"
            onSubmit={handleDisableWithPassword}
            isLoading={isLoading}
            onSwitchToOtp={() => { setMode("otp"); }}
          />
        ) : (
          <TwoFactorOtpAuth
            email={email}
            submitLabel="Verify & Disable"
            onSubmit={handleDisableWithOtp}
            isLoading={isLoading}
            onSwitchToPassword={hasPassword ? () => { setMode("password"); } : undefined}
          />
        )}
      </div>
    </div>
  );
}

interface TwoFactorSetupProps {
  email: string;
  hasPassword?: boolean;
  onSuccess: (codes: string[]) => void;
}

function TwoFactorSetup({ email, hasPassword, onSuccess }: TwoFactorSetupProps): JSX.Element {
  const [step, setStep] = useState<"auth" | "verify" | "backup">("auth");
  const [mode, setMode] = useState<"password" | "otp">(hasPassword ? "password" : "otp");
  const [totpURI, setTotpURI] = useState("");
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStartWithPassword(password: string): Promise<void> {
    setError(null);
    setIsLoading(true);
    try {
      const res = await authClient.twoFactor.enable({ password });
      if (res.error) {
        setError(res.error.message ?? FAILED_TO_START_2FA);
      } else if ("totpURI" in res.data) {
        setTotpURI(res.data.totpURI);
        setBackupCodes(res.data.backupCodes);
        setStep("verify");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleStartWithOtp(otp: string): Promise<void> {
    setError(null);
    setIsLoading(true);
    try {
      const verifyRes = await verifyOtpAction({ otp });
      if (!verifyRes.success) {
        setError(verifyRes.error);
        setIsLoading(false);
        return;
      }
      const res = await authClient.twoFactor.enable({});
      if (res.error) {
        setError(res.error.message ?? FAILED_TO_START_2FA);
      } else if ("totpURI" in res.data) {
        setTotpURI(res.data.totpURI);
        setBackupCodes(res.data.backupCodes);
        setStep("verify");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleTotpVerify(code: string): Promise<void> {
    setError(null);
    setIsLoading(true);
    try {
      const res = await authClient.twoFactor.verifyTotp({ code });
      if (res.error) {
        setError(res.error.message ?? "Invalid verification code");
      } else {
        onSuccess(backupCodes);
        setStep("backup");
      }
    } catch {
      setError("Failed to verify code");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-4 max-w-md">
      {error ? <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</div> : null}

      {step === "auth" && (
        <div className="space-y-3">
          {mode === "password" ? (
            <TwoFactorPasswordAuth
              label="Account Password"
              submitLabel="Continue Setup"
              onSubmit={handleStartWithPassword}
              isLoading={isLoading}
              onSwitchToOtp={() => { setMode("otp"); }}
            />
          ) : (
            <TwoFactorOtpAuth
              email={email}
              submitLabel="Verify & Continue"
              onSubmit={handleStartWithOtp}
              isLoading={isLoading}
              onSwitchToPassword={hasPassword ? () => { setMode("password"); } : undefined}
            />
          )}
        </div>
      )}

      {step === "verify" && (
        <TotpCodeVerifyForm
          totpURI={totpURI}
          onVerify={handleTotpVerify}
          isLoading={isLoading}
        />
      )}

      {step === "backup" && <BackupCodesDisplay codes={backupCodes} />}
    </div>
  );
}

export function ProfileTwoFactorView({
  user,
  hasPassword,
  twoFactorEnabled: initialEnabled,
  inline = false,
}: {
  user: { email: string; name?: string | null };
  hasPassword?: boolean;
  twoFactorEnabled?: boolean | null;
  inline?: boolean;
}): JSX.Element {
  const router = useRouter();
  const [isEnabled, setOptimisticEnabled] = useOptimistic(
    Boolean(initialEnabled),
    (_state: boolean, next: boolean) => next,
  );
  const [pendingBackupCodes, setPendingBackupCodes] = useState<string[] | null>(null);

  const handleEnabled = (codes: string[]): void => {
    setPendingBackupCodes(codes);
    startTransition(async () => {
      setOptimisticEnabled(true);
      await syncAuthClientSession();
      router.refresh();
    });
  };

  const handleDisabled = (): void => {
    setPendingBackupCodes(null);
    startTransition(async () => {
      setOptimisticEnabled(false);
      await syncAuthClientSession();
      router.refresh();
    });
  };

  let body: JSX.Element;
  if (pendingBackupCodes) {
    body = (
      <BackupCodesDisplay
        codes={pendingBackupCodes}
        onDone={() => { setPendingBackupCodes(null); }}
      />
    );
  } else if (isEnabled) {
    body = (
      <TwoFactorActive
        email={user.email}
        hasPassword={hasPassword}
        onDisabled={handleDisabled}
      />
    );
  } else {
    body = (
      <TwoFactorSetup
        email={user.email}
        hasPassword={hasPassword}
        onSuccess={handleEnabled}
      />
    );
  }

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
                Two-Factor Authentication (TOTP)
              </CardTitle>
              <CardDescription>
                Secure your account with an authenticator app (Google Authenticator, 1Password, Authy).
              </CardDescription>
            </div>
            {isEnabled ? (
              <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-0">
                <ShieldCheck className="mr-1 h-3.5 w-3.5" /> Active
              </Badge>
            ) : (
              <Badge variant="secondary" className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-0">
                <ShieldAlert className="mr-1 h-3.5 w-3.5" /> Inactive
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>{body}</CardContent>
      </Card>
    </div>
  );
}
