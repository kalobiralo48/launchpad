"use client";

import { CheckCircle2Icon, ShieldAlertIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/utils";

interface ProfileAccountSummaryCardProps {
  activeSessionsCount: number;
  hasPassword: boolean;
  twoFactorEnabled?: boolean | null;
}

export function ProfileAccountSummaryCard({
  activeSessionsCount,
  hasPassword,
  twoFactorEnabled,
}: ProfileAccountSummaryCardProps): React.JSX.Element {
  return (
    <Card className="rounded-2xl border-border/70 bg-card shadow-xs overflow-hidden">
      <CardHeader className="pb-3 pt-5 px-5 border-b border-border/40">
        <CardTitle className="text-sm font-semibold tracking-tight text-foreground">
          Account Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="p-5 space-y-3.5 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Active Sessions</span>
          <span className="font-semibold text-foreground font-mono">
            {activeSessionsCount} {activeSessionsCount === 1 ? "Session" : "Sessions"}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Password</span>
          <Link
            href="/dashboard/profile?section=password"
            className={cn(
              "font-medium hover:underline flex items-center gap-1",
              hasPassword ? "text-emerald-500" : "text-amber-500",
            )}
          >
            {hasPassword ? (
              <>
                <CheckCircle2Icon className="size-3.5" />
                <span>Strong</span>
              </>
            ) : (
              <>
                <ShieldAlertIcon className="size-3.5" />
                <span>None (OAuth)</span>
              </>
            )}
          </Link>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">2FA</span>
          <Link
            href="/dashboard/profile?section=2fa"
            className={cn(
              "font-medium hover:underline flex items-center gap-1",
              twoFactorEnabled ? "text-emerald-500" : "text-muted-foreground",
            )}
          >
            {twoFactorEnabled ? (
              <>
                <CheckCircle2Icon className="size-3.5" />
                <span>Enabled</span>
              </>
            ) : (
              <span>Disabled</span>
            )}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
