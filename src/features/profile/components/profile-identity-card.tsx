import {
  AtSignIcon,
  CalendarIcon,
  KeyRoundIcon,
  MailIcon,
  ShieldCheckIcon,
  UserIcon,
} from "lucide-react";
import React from "react";

export interface ProfileIdentityCardProps {
  user: {
    name: string;
    username?: string | null;
    email: string;
    twoFactorEnabled?: boolean | null;
    createdAt?: Date | string | null;
  };
  hasPassword: boolean;
  sessionCount: number;
  connectedProviderCount: number;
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

function IdentityRow({
  icon: Icon,
  label,
  value,
  mono = false,
}: {
  icon: typeof UserIcon;
  label: string;
  value: string;
  mono?: boolean;
}): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
        <Icon className="size-3.5 shrink-0" />
        <span>{label}</span>
      </div>
      <span
        className={`truncate text-xs font-medium text-foreground ${
          mono ? "font-mono" : ""
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export function ProfileIdentityCard({
  user,
  hasPassword,
  sessionCount,
  connectedProviderCount,
}: ProfileIdentityCardProps): React.JSX.Element {
  const handle = user.username ? `@${user.username}` : "@member";
  const joinedDate = formatJoinedDate(user.createdAt);
  const is2FA = Boolean(user.twoFactorEnabled);

  return (
    <div className="space-y-4">
      <div className="space-y-0.5 px-0.5">
        <h2 className="font-secondary text-sm font-semibold text-foreground">
          Identity Card
        </h2>
        <p className="text-xs text-muted-foreground">
          Public handle, verified contact, and account posture.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/60 bg-card divide-y divide-border/50 shadow-xs">
        <IdentityRow icon={UserIcon} label="Member" value={user.name} />
        <IdentityRow icon={AtSignIcon} label="Handle" value={handle} mono />
        <IdentityRow icon={MailIcon} label="Email" value={user.email} />
        <IdentityRow icon={CalendarIcon} label="Joined" value={joinedDate} />
        <IdentityRow
          icon={KeyRoundIcon}
          label="Password"
          value={hasPassword ? "Configured" : "Not Set"}
        />
        <IdentityRow
          icon={ShieldCheckIcon}
          label="2FA Shield"
          value={is2FA ? "Enabled" : "Disabled"}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-2xs">
          <span className="text-[11px] font-medium text-muted-foreground">
            Active Sessions
          </span>
          <p className="mt-1 font-secondary text-2xl font-bold text-foreground">
            {sessionCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-2xs">
          <span className="text-[11px] font-medium text-muted-foreground">
            Linked SSO
          </span>
          <p className="mt-1 font-secondary text-2xl font-bold text-primary">
            {connectedProviderCount}
          </p>
        </div>
      </div>
    </div>
  );
}

