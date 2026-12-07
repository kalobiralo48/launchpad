"use client";

import {
  ChevronDownIcon,
  ChevronRightIcon,
  KeyRoundIcon,
  ShieldCheckIcon,
} from "lucide-react";
import React, { useState } from "react";

import { Badge } from "@/shared/components/ui/badge";

import { ProfilePasswordView } from "./profile-password-view";
import { ProfileTwoFactorView } from "./profile-two-factor-view";

interface NotionProfileSecurityRowsProps {
  user: {
    email: string;
    name?: string | null;
  };
  hasPassword: boolean;
  twoFactorEnabled?: boolean | null;
  defaultOpenSection?: "password" | "2fa" | null;
}

function getPasswordButtonLabel(isOpen: boolean, hasPassword: boolean): string {
  if (isOpen) return "Close";
  return hasPassword ? "Change Password" : "Set Password";
}

function PasswordCollapsibleRow({
  user,
  hasPassword,
  defaultOpen,
}: {
  user: { email: string; name?: string | null };
  hasPassword: boolean;
  defaultOpen: boolean;
}): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const buttonLabel = getPasswordButtonLabel(isOpen, hasPassword);

  return (
    <div className="transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:px-4 hover:bg-muted/20">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg border border-border/70 bg-muted/30 text-muted-foreground shrink-0">
            <KeyRoundIcon className="size-4" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-foreground">
              Account Password
            </span>
            {hasPassword ? (
              <Badge
                variant="outline"
                className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25 text-[10px] font-medium px-2 py-0 gap-1"
              >
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>Configured</span>
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25 text-[10px] font-medium px-2 py-0 gap-1"
              >
                <span className="size-1.5 rounded-full bg-amber-500" />
                <span>Not Set</span>
              </Badge>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsOpen((prev) => !prev);
          }}
          aria-expanded={isOpen}
          className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors self-end sm:self-center cursor-pointer select-none"
        >
          <span>{buttonLabel}</span>
          {isOpen ? (
            <ChevronDownIcon className="size-3.5" />
          ) : (
            <ChevronRightIcon className="size-3.5" />
          )}
        </button>
      </div>

      {isOpen ? (
        <div className="p-4 sm:p-5 bg-muted/10 border-t border-border/40 animate-in fade-in-0 duration-150">
          <ProfilePasswordView
            user={user}
            hasPassword={hasPassword}
            inline={true}
          />
        </div>
      ) : null}
    </div>
  );
}

function TwoFactorCollapsibleRow({
  user,
  hasPassword,
  twoFactorEnabled,
  defaultOpen,
}: {
  user: { email: string; name?: string | null };
  hasPassword: boolean;
  twoFactorEnabled?: boolean | null;
  defaultOpen: boolean;
}): React.JSX.Element {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const is2FA = Boolean(twoFactorEnabled);

  return (
    <div className="transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:px-4 hover:bg-muted/20">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg border border-border/70 bg-muted/30 text-muted-foreground shrink-0">
            <ShieldCheckIcon className="size-4" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-foreground">
              Two-Factor Authentication (2FA)
            </span>
            {is2FA ? (
              <Badge
                variant="outline"
                className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25 text-[10px] font-medium px-2 py-0 gap-1"
              >
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>Enabled</span>
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25 text-[10px] font-medium px-2 py-0 gap-1"
              >
                <span className="size-1.5 rounded-full bg-amber-500" />
                <span>Disabled</span>
              </Badge>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsOpen((prev) => !prev);
          }}
          aria-expanded={isOpen}
          className="flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors self-end sm:self-center cursor-pointer select-none"
        >
          <span>{isOpen ? "Close" : "Configure 2FA"}</span>
          {isOpen ? (
            <ChevronDownIcon className="size-3.5" />
          ) : (
            <ChevronRightIcon className="size-3.5" />
          )}
        </button>
      </div>

      {isOpen ? (
        <div className="p-4 sm:p-5 bg-muted/10 border-t border-border/40 animate-in fade-in-0 duration-150">
          <ProfileTwoFactorView
            user={user}
            hasPassword={hasPassword}
            twoFactorEnabled={twoFactorEnabled}
            inline={true}
          />
        </div>
      ) : null}
    </div>
  );
}

export function NotionProfileSecurityRows({
  user,
  hasPassword,
  twoFactorEnabled,
  defaultOpenSection = null,
}: NotionProfileSecurityRowsProps): React.JSX.Element {
  return (
    <div className="rounded-2xl border border-border/60 bg-card divide-y divide-border/50 shadow-xs overflow-hidden">
      <PasswordCollapsibleRow
        user={user}
        hasPassword={hasPassword}
        defaultOpen={defaultOpenSection === "password"}
      />
      <TwoFactorCollapsibleRow
        user={user}
        hasPassword={hasPassword}
        twoFactorEnabled={twoFactorEnabled}
        defaultOpen={defaultOpenSection === "2fa"}
      />
    </div>
  );
}
