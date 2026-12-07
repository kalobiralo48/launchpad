import {
  AtSignIcon,
  BriefcaseIcon,
  CalendarIcon,
  MailIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
} from "lucide-react";
import React from "react";

import { Badge } from "@/shared/components/ui/badge";

interface NotionProfilePropertiesProps {
  user: {
    username?: string | null;
    email: string;
    twoFactorEnabled?: boolean | null;
    createdAt?: Date | string | null;
  };
}

function formatJoinedDate(createdAt?: Date | string | null): string {
  if (!createdAt) return "Recent";
  const date = typeof createdAt === "string" ? new Date(createdAt) : createdAt;
  if (Number.isNaN(date.getTime())) return "Recent";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date);
}

export function NotionProfileProperties({
  user,
}: NotionProfilePropertiesProps): React.JSX.Element {
  const handle = user.username ? `@${user.username}` : "@user";
  const joinedDate = formatJoinedDate(user.createdAt);
  const is2FA = Boolean(user.twoFactorEnabled);

  return (
    <div className="w-full max-w-md mx-auto my-6 text-sm divide-y divide-border/40 border-y border-border/40 py-1">
      {/* Handle */}
      <div className="flex items-center justify-between py-2.5 px-1">
        <div className="flex items-center gap-2 text-muted-foreground w-32 shrink-0">
          <AtSignIcon className="size-4" />
          <span className="text-xs font-medium">Handle</span>
        </div>
        <span className="text-xs font-mono font-medium text-foreground truncate">
          {handle}
        </span>
      </div>

      {/* Email */}
      <div className="flex items-center justify-between py-2.5 px-1">
        <div className="flex items-center gap-2 text-muted-foreground w-32 shrink-0">
          <MailIcon className="size-4" />
          <span className="text-xs font-medium">Email</span>
        </div>
        <span className="text-xs font-medium text-foreground truncate">
          {user.email}
        </span>
      </div>

      {/* Joined */}
      <div className="flex items-center justify-between py-2.5 px-1">
        <div className="flex items-center gap-2 text-muted-foreground w-32 shrink-0">
          <CalendarIcon className="size-4" />
          <span className="text-xs font-medium">Joined</span>
        </div>
        <span className="text-xs font-medium text-foreground">
          {joinedDate}
        </span>
      </div>

      {/* Security */}
      <div className="flex items-center justify-between py-2.5 px-1">
        <div className="flex items-center gap-2 text-muted-foreground w-32 shrink-0">
          {is2FA ? (
            <ShieldCheckIcon className="size-4 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <ShieldAlertIcon className="size-4 text-amber-600 dark:text-amber-400" />
          )}
          <span className="text-xs font-medium">Security</span>
        </div>
        <div>
          {is2FA ? (
            <Badge
              variant="outline"
              className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25 text-[11px] font-medium px-2 py-0.5"
            >
              2FA Enabled
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25 text-[11px] font-medium px-2 py-0.5"
            >
              2FA Disabled
            </Badge>
          )}
        </div>
      </div>

      {/* Workspace */}
      <div className="flex items-center justify-between py-2.5 px-1">
        <div className="flex items-center gap-2 text-muted-foreground w-32 shrink-0">
          <BriefcaseIcon className="size-4" />
          <span className="text-xs font-medium">Workspace</span>
        </div>
        <div>
          <Badge
            variant="secondary"
            className="text-[11px] font-medium px-2 py-0.5 bg-muted text-muted-foreground"
          >
            Member
          </Badge>
        </div>
      </div>
    </div>
  );
}
