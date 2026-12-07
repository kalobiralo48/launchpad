"use client";

import { CheckIcon, Loader2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useOptimistic, useState, useTransition } from "react";

import { authClient } from "@/features/auth/client";
import { GitHubIcon, GoogleIcon } from "@/features/auth/components/auth-icons";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";

import { unlinkAccountAction } from "../services/profile-actions";
import type { OAuthProviderId } from "../types/profile";

interface ProfileConnectedAccountsCardProps {
  connectedProviders: string[];
  hideHeader?: boolean;
}

function VercelIcon(props: React.SVGProps<SVGSVGElement>): React.JSX.Element {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" {...props}>
      <path fill="currentColor" d="m12 2 10 18H2L12 2z" />
    </svg>
  );
}

interface ProviderRowProps {
  id: OAuthProviderId;
  name: string;
  icon: React.ReactNode;
  isConnected: boolean;
  isProcessing: boolean;
  onConnect: (provider: OAuthProviderId) => void;
  onUnlink: (provider: OAuthProviderId) => void;
}

function ProviderRow({
  id,
  name,
  icon,
  isConnected,
  isProcessing,
  onConnect,
  onUnlink,
}: ProviderRowProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between px-5 py-4 hover:bg-muted/25 transition-colors">
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-xl border border-border/60 bg-muted/50 text-foreground">
          {icon}
        </div>
        <span className="text-xs font-semibold text-foreground sm:text-sm">{name}</span>
      </div>

      {isConnected ? (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={isProcessing}
          onClick={() => { onUnlink(id); }}
          className="h-7 rounded-full text-xs font-semibold gap-1 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          {isProcessing ? <Loader2Icon className="size-3 animate-spin" /> : <CheckIcon className="size-3" />}
          <span>Connected</span>
        </Button>
      ) : (
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isProcessing}
          onClick={() => { onConnect(id); }}
          className="h-7 rounded-full text-xs font-medium"
        >
          {isProcessing ? <Loader2Icon className="size-3 animate-spin" /> : null}
          <span>Connect</span>
        </Button>
      )}
    </div>
  );
}

export function ProfileConnectedAccountsCard({
  connectedProviders,
  hideHeader = false,
}: ProfileConnectedAccountsCardProps): React.JSX.Element {
  const router = useRouter();
  const [activeProviders, removeOptimisticProvider] = useOptimistic(
    connectedProviders,
    (state: string[], providerId: string) => state.filter((p) => p !== providerId),
  );
  const [processingId, setProcessingId] = useState<OAuthProviderId | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleConnect = async (provider: OAuthProviderId): Promise<void> => {
    setErrorMessage(null);
    if (provider === "vercel") {
      setErrorMessage("Vercel integration is currently in preview.");
      return;
    }

    try {
      await authClient.linkSocial({
        provider,
        callbackURL: "/dashboard/profile",
      });
    } catch {
      setErrorMessage(`Failed to initiate ${provider} connection.`);
    }
  };

  const handleUnlink = (provider: OAuthProviderId): void => {
    setErrorMessage(null);
    setProcessingId(provider);

    startTransition(async () => {
      try {
        removeOptimisticProvider(provider);
        const res = await unlinkAccountAction({ providerId: provider });
        if (!res.success) {
          setErrorMessage(res.error);
          return;
        }
        router.refresh();
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : "Failed to unlink account.";
        setErrorMessage(message);
      } finally {
        setProcessingId(null);
      }
    });
  };

  const content = (
    <div className="space-y-3">
      {errorMessage ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {errorMessage}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-border/60 bg-card divide-y divide-border/50 shadow-xs">
        <ProviderRow
          id="github"
          name="GitHub"
          icon={<GitHubIcon />}
          isConnected={activeProviders.includes("github")}
          isProcessing={processingId === "github" || isPending}
          onConnect={(id) => { void handleConnect(id); }}
          onUnlink={handleUnlink}
        />

        <ProviderRow
          id="google"
          name="Google"
          icon={<GoogleIcon />}
          isConnected={activeProviders.includes("google")}
          isProcessing={processingId === "google" || isPending}
          onConnect={(id) => { void handleConnect(id); }}
          onUnlink={handleUnlink}
        />

        <ProviderRow
          id="vercel"
          name="Vercel"
          icon={<VercelIcon />}
          isConnected={activeProviders.includes("vercel")}
          isProcessing={processingId === "vercel" || isPending}
          onConnect={(id) => { void handleConnect(id); }}
          onUnlink={handleUnlink}
        />
      </div>
    </div>
  );

  if (hideHeader) {
    return content;
  }

  return (
    <Card className="rounded-2xl border-border/70 bg-card shadow-xs overflow-hidden">
      <CardHeader className="pb-3 pt-5 px-5">
        <CardTitle className="text-sm font-semibold tracking-tight text-foreground">
          Connected Accounts
        </CardTitle>
      </CardHeader>
      <CardContent className="p-5 pt-0">
        {content}
      </CardContent>
    </Card>
  );
}
