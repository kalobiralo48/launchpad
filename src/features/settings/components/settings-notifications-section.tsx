"use client";

import { Bell, FileText, Mail, Newspaper, ShieldCheck, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { type JSX, startTransition, useOptimistic, useState } from "react";

import { Switch } from "@/shared/components/ui/switch";
import { useLocalStorageValue } from "@/shared/hooks/use-local-storage-state";

import { updateBlogEmailSubscriptionAction } from "../services/settings-actions";
import type { NotificationPreferences } from "../types/settings";

const INITIAL_PREFERENCES: NotificationPreferences = {
  securityAlerts: true,
  systemUpdates: true,
  marketingEmails: false,
  weeklyDigest: false,
};

function isObject(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null;
}

function parsePreferences(raw: string | null): NotificationPreferences {
  if (!raw) {
    return INITIAL_PREFERENCES;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isObject(parsed)) {
      return {
        securityAlerts: typeof parsed.securityAlerts === "boolean" ? parsed.securityAlerts : true,
        systemUpdates: typeof parsed.systemUpdates === "boolean" ? parsed.systemUpdates : true,
        marketingEmails: typeof parsed.marketingEmails === "boolean" ? parsed.marketingEmails : false,
        weeklyDigest: typeof parsed.weeklyDigest === "boolean" ? parsed.weeklyDigest : false,
      };
    }
  } catch {
    return INITIAL_PREFERENCES;
  }
  return INITIAL_PREFERENCES;
}

function serializePreferences(prefs: NotificationPreferences): string {
  return JSON.stringify(prefs);
}

interface SettingsNotificationsSectionProps {
  initialBlogEmailSubscribed?: boolean;
}

interface NotificationToggleRowProps {
  icon: typeof Bell;
  title: string;
  badge?: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  errorMessage?: string | null;
  onCheckedChange: (checked: boolean) => void;
}

function NotificationToggleRow({
  icon: Icon,
  title,
  badge,
  description,
  checked,
  disabled = false,
  errorMessage,
  onCheckedChange,
}: NotificationToggleRowProps): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/25">
      <div className="flex items-start gap-3.5">
        <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted/50 text-foreground">
          <Icon className="size-4" />
        </div>
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-foreground sm:text-sm">{title}</span>
            {badge ? (
              <span className="rounded-full border border-primary/25 bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                {badge}
              </span>
            ) : null}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
          {errorMessage ? (
            <p className="text-xs font-medium text-destructive">{errorMessage}</p>
          ) : null}
        </div>
      </div>

      <Switch
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
        aria-label={title}
      />
    </div>
  );
}

export function SettingsNotificationsSection({
  initialBlogEmailSubscribed = false,
}: SettingsNotificationsSectionProps): JSX.Element {
  const router = useRouter();
  const [blogEmailSubscribed, setOptimisticBlogSubscribed] = useOptimistic(
    initialBlogEmailSubscribed,
    (_state: boolean, next: boolean) => next,
  );
  const [isUpdatingBlogPref, setIsUpdatingBlogPref] = useState(false);
  const [blogPrefError, setBlogPrefError] = useState<string | null>(null);
  const [preferences, setPreferences] = useLocalStorageValue<NotificationPreferences>(
    "notification_prefs",
    INITIAL_PREFERENCES,
    parsePreferences,
    serializePreferences,
  );

  function toggle(key: keyof NotificationPreferences, value: boolean): void {
    setPreferences({ ...preferences, [key]: value });
  }

  function handleToggleBlogSubscription(checked: boolean): void {
    setIsUpdatingBlogPref(true);
    setBlogPrefError(null);

    startTransition(async () => {
      try {
        setOptimisticBlogSubscribed(checked);
        const res = await updateBlogEmailSubscriptionAction({ subscribed: checked });
        if (!res.success) {
          setBlogPrefError(res.error);
          return;
        }
        router.refresh();
      } catch {
        setBlogPrefError("Failed to update subscription preference.");
      } finally {
        setIsUpdatingBlogPref(false);
      }
    });
  }

  const items = [
    {
      key: "securityAlerts" as const,
      icon: ShieldCheck,
      title: "Security & Login Alerts",
      description: "Critical notifications regarding new device logins, password updates, or suspicious activity.",
    },
    {
      key: "systemUpdates" as const,
      icon: Sparkles,
      title: "System & Feature Updates",
      description: "Product release notes, performance improvements, and major architectural announcements.",
    },
    {
      key: "marketingEmails" as const,
      icon: Mail,
      title: "Marketing & Newsletters",
      description: "Periodic emails with developer tips, workflow templates, and community highlights.",
    },
    {
      key: "weeklyDigest" as const,
      icon: FileText,
      title: "Weekly Activity Digest",
      description: "A consolidated weekly summary of published articles, comments, and engagement stats.",
    },
  ];

  return (
    <section className="space-y-3">
      <div className="space-y-0.5 px-0.5">
        <h3 className="font-secondary flex items-center gap-2 text-sm font-semibold text-foreground">
          <Bell className="size-4 text-primary" />
          <span>Email & Article Alerts</span>
        </h3>
        <p className="text-xs text-muted-foreground">
          Choose which email updates and activity alerts you want to receive.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/60 bg-card divide-y divide-border/50 shadow-xs">
        <NotificationToggleRow
          icon={Newspaper}
          title="Article Alerts"
          badge="Account synced"
          description="Receive formatted editorial email alerts whenever new technical guides and blog posts are published."
          checked={blogEmailSubscribed}
          disabled={isUpdatingBlogPref}
          errorMessage={blogPrefError}
          onCheckedChange={(checked) => {
            handleToggleBlogSubscription(checked);
          }}
        />
        {items.map((item) => (
          <NotificationToggleRow
            key={item.key}
            icon={item.icon}
            title={item.title}
            description={item.description}
            checked={preferences[item.key]}
            onCheckedChange={(checked) => {
              toggle(item.key, checked);
            }}
          />
        ))}
      </div>
    </section>
  );
}
