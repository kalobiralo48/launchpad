"use client";

import { ChevronRight, KeyRound, ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { JSX } from "react";

import { Badge } from "@/shared/components/ui/badge";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/utils";

interface ProfileSecuritySectionProps {
  hasPassword?: boolean;
  twoFactorEnabled?: boolean | null;
}

export function ProfileSecuritySection({
  hasPassword,
  twoFactorEnabled,
}: ProfileSecuritySectionProps): JSX.Element {
  return (
    <div className="space-y-6">
      <Card className="border-border/60 bg-card shadow-sm">
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-primary" />
                  Account Password
                </CardTitle>
                {hasPassword ? (
                  <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-0">
                    <ShieldCheck className="mr-1 h-3.5 w-3.5" /> Configured
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-0">
                    <ShieldAlert className="mr-1 h-3.5 w-3.5" /> No Password Set (OAuth)
                  </Badge>
                )}
              </div>
              <CardDescription>
                {hasPassword
                  ? "Manage or change your account password for credential sign-in."
                  : "Set an account password to enable direct email & password sign-in alongside OAuth."}
              </CardDescription>
            </div>

            <Link
              href="/dashboard/profile?section=password"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5 self-start sm:self-auto")}
            >
              {hasPassword ? "Change Password" : "Set Password"}
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </CardHeader>
      </Card>

      <Card className="border-border/60 bg-card shadow-sm">
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg font-semibold">
                  Two-Factor Authentication (2FA)
                </CardTitle>
                {twoFactorEnabled ? (
                  <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-0">
                    <ShieldCheck className="mr-1 h-3.5 w-3.5" /> Enabled
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-0">
                    <ShieldAlert className="mr-1 h-3.5 w-3.5" /> Disabled
                  </Badge>
                )}
              </div>
              <CardDescription>
                Add an extra layer of security to your account with time-based one-time passcodes (TOTP).
              </CardDescription>
            </div>

            <Link
              href="/dashboard/profile?section=2fa"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5 self-start sm:self-auto")}
            >
              Configure 2FA
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </CardHeader>
      </Card>
    </div>
  );
}
