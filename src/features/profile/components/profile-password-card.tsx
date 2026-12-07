"use client";

import { ChevronDownIcon, KeyRoundIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { cn } from "@/shared/lib/utils";

interface ProfilePasswordCardProps {
  hasPassword: boolean;
}

export function ProfilePasswordCard({
  hasPassword,
}: ProfilePasswordCardProps): React.JSX.Element {
  return (
    <Card className="rounded-2xl border-border/70 bg-card shadow-xs overflow-hidden">
      <CardHeader className="pb-3 pt-5 px-5">
        <CardTitle className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2">
          <KeyRoundIcon className="size-4 text-primary" />
          Change Password
        </CardTitle>
      </CardHeader>
      <CardContent className="p-5 pt-0 space-y-4">
        <Link
          href="/dashboard/profile?section=password"
          className="flex items-center justify-between w-full rounded-xl border border-border/70 bg-muted/20 px-3.5 py-2.5 text-xs font-medium text-foreground hover:bg-muted/40 transition-colors"
        >
          <span>{hasPassword ? "Change Password" : "Set Account Password"}</span>
          <ChevronDownIcon className="size-4 text-muted-foreground" />
        </Link>

        <div className="space-y-1.5 pt-1">
          <div className="h-1.5 w-full rounded-full bg-muted/60 overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                hasPassword ? "w-4/5 bg-emerald-500" : "w-1/12 bg-amber-500",
              )}
            />
          </div>
          <span className="block text-[11px] text-muted-foreground font-mono text-center">
            {hasPassword ? "Strength: Strong" : "No Password Set (OAuth only)"}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
