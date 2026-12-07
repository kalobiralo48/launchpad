"use client";

import { CheckCircle2Icon, ShieldAlertIcon, ShieldCheckIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

import { Badge } from "@/shared/components/ui/badge";
import { buttonVariants } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/utils";

interface ProfileTwoFactorCardProps {
  twoFactorEnabled?: boolean | null;
}

export function ProfileTwoFactorCard({
  twoFactorEnabled,
}: ProfileTwoFactorCardProps): React.JSX.Element {
  return (
    <Card className="rounded-2xl border-border/70 bg-card shadow-xs overflow-hidden">
      <CardHeader className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 p-5 pb-3">
        <div className="space-y-1">
          <CardTitle className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
            <ShieldCheckIcon className="size-4 text-primary" />
            Two-Factor Authentication
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Manage or change your account security for sign-in verification.
          </p>
        </div>

        <Link
          href="/dashboard/profile?section=2fa"
          className={cn(buttonVariants({ size: "sm" }), "h-8 text-xs font-semibold shrink-0")}
        >
          Configure 2FA
        </Link>
      </CardHeader>

      <CardContent className="p-5 pt-2 space-y-3">
        <div className="rounded-xl border border-border/60 bg-muted/10 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">Two-Factor 2FA</span>
            {twoFactorEnabled ? (
              <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium gap-1">
                <CheckCircle2Icon className="size-3" />
                <span>Enabled</span>
              </Badge>
            ) : (
              <Badge variant="outline" className="border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[11px] font-medium gap-1">
                <ShieldAlertIcon className="size-3" />
                <span>Disabled</span>
              </Badge>
            )}
          </div>

          <div className="h-1.5 w-full rounded-full bg-muted/60 overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                twoFactorEnabled ? "w-1/2 bg-emerald-500" : "w-1/12 bg-amber-500",
              )}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
