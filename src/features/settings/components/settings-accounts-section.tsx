"use client";

import { Check, Globe, Link2, Loader2, Unlink } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition, type JSX } from "react";

import { authClient } from "@/features/auth/client";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";

import { unlinkAccountAction } from "../services/settings-actions";
import type { ConnectedAccountItem } from "../types/settings";

interface SettingsAccountsSectionProps {
  accounts: ConnectedAccountItem[];
}

interface ProviderRowProps {
  id: "google" | "github";
  name: string;
  connected: boolean;
  description: string;
  isUnlinking: boolean;
  onDisconnect: (id: string) => void;
  onConnect: (id: "google" | "github") => Promise<void>;
}

function SettingsAccountRow({
  id,
  name,
  connected,
  description,
  isUnlinking,
  onDisconnect,
  onConnect,
}: ProviderRowProps): JSX.Element {
  return (
    <div className="flex flex-col gap-3 px-5 py-4 transition-colors hover:bg-muted/25 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground sm:text-sm">{name}</span>
          {connected ? (
            <Badge variant="secondary" className="border-0 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
              <Check className="mr-1 h-3 w-3" /> Connected
            </Badge>
          ) : (
            <Badge variant="outline" className="px-2 py-0.5 text-[10px] text-muted-foreground">
              Not connected
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>

      {connected ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => { onDisconnect(id); }}
          disabled={isUnlinking}
          className="gap-1 self-start rounded-full px-4 text-xs text-muted-foreground hover:border-destructive/40 hover:text-destructive sm:self-auto"
        >
          {isUnlinking ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Unlink className="h-3.5 w-3.5" />
          )}
          Disconnect
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => { void onConnect(id); }}
          className="gap-1 rounded-full text-xs"
        >
          <Globe className="h-3.5 w-3.5" />
          Connect
        </Button>
      )}
    </div>
  );
}

export function SettingsAccountsSection({ accounts }: SettingsAccountsSectionProps): JSX.Element {
  const router = useRouter();
  const [accountList, removeOptimisticAccount] = useOptimistic(
    accounts,
    (state: ConnectedAccountItem[], providerId: string) =>
      state.filter((a) => a.providerId !== providerId),
  );
  const [unlinkingProvider, setUnlinkingProvider] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const isGoogleConnected = accountList.some((a) => a.providerId === "google");
  const isGithubConnected = accountList.some((a) => a.providerId === "github");

  async function handleConnect(provider: "google" | "github"): Promise<void> {
    setError(null);
    try {
      await authClient.linkSocial({
        provider,
        callbackURL: "/dashboard/settings",
      });
    } catch {
      setError(`Failed to connect ${provider}.`);
    }
  }

  function handleDisconnect(providerId: string): void {
    setError(null);
    setUnlinkingProvider(providerId);

    startTransition(async () => {
      try {
        removeOptimisticAccount(providerId);
        const res = await unlinkAccountAction({ providerId });
        if (!res.success) {
          setError(res.error);
          return;
        }
        router.refresh();
      } catch {
        setError("Failed to disconnect account.");
      } finally {
        setUnlinkingProvider(null);
      }
    });
  }

  const providers = [
    {
      id: "google" as const,
      name: "Google",
      connected: isGoogleConnected,
      description: "Sign in with your verified Google email and workspace credentials.",
    },
    {
      id: "github" as const,
      name: "GitHub",
      connected: isGithubConnected,
      description: "Sync your developer profile, public repos, and GitHub authentication.",
    },
  ];

  return (
    <section className="space-y-3">
      <div className="font-secondary space-y-0.5 px-0.5">
        <h3 className="flex items-center gap-2 font-medium text-foreground">
          <Link2 className="size-4 text-primary" />
          <span>Connected Accounts</span>
        </h3>
        <p className="text-xs text-muted-foreground">
          Link single sign-on (SSO) providers to your account for passwordless login.
        </p>
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-border/60 bg-card divide-y divide-border/50 shadow-xs">
        {providers.map((p) => (
          <SettingsAccountRow
            key={p.id}
            id={p.id}
            name={p.name}
            connected={p.connected}
            description={p.description}
            isUnlinking={unlinkingProvider === p.id}
            onDisconnect={handleDisconnect}
            onConnect={handleConnect}
          />
        ))}
      </div>
    </section>
  );
}
