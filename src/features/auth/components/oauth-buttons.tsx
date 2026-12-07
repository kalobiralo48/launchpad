"use client";

import { Loader2Icon } from "lucide-react";
import React, { useState, type JSX } from "react";

import { Button } from "@/shared/components/ui/button";

import { authClient } from "../client";

import { AppleIcon, GitHubIcon, GoogleIcon } from "./auth-icons";

export interface OAuthButtonsProps {
  callbackURL?: string;
  onError?: (error: string) => void;
  showDivider?: boolean;
  providers?: ("google" | "github" | "apple")[];
}

export function OAuthButtons({
  callbackURL,
  onError,
  showDivider = true,
  providers = ["google", "github"],
}: OAuthButtonsProps): JSX.Element {
  const [loadingProvider, setLoadingProvider] = useState<"google" | "github" | "apple" | null>(null);

  const handleOAuthSignIn = async (provider: "google" | "github" | "apple"): Promise<void> => {
    try {
      setLoadingProvider(provider);
      const targetURL = callbackURL ?? (typeof window !== "undefined" ? window.location.href : "/");

      if (provider === "apple") {
        setLoadingProvider(null);
        onError?.("Apple Sign-In is coming soon. Please use Google or GitHub.");
        return;
      }

      const { error } = await authClient.signIn.social({
        provider,
        callbackURL: targetURL,
      });

      if (error) {
        setLoadingProvider(null);
        onError?.(error.message ?? "OAuth sign-in failed. Please try again.");
      }
    } catch (err) {
      setLoadingProvider(null);
      const message = err instanceof Error ? err.message : "An unexpected error occurred during OAuth.";
      onError?.(message);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {showDivider ? (
        <div className="relative my-1">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border/40" />
          </div>
          <div className="relative flex justify-center text-[11px] font-medium uppercase">
            <span className="bg-popover px-2 text-muted-foreground/80 tracking-wider">OR</span>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        {providers.includes("google") && (
          <Button
            type="button"
            variant="outline"
            disabled={loadingProvider !== null}
            onClick={() => {
              void handleOAuthSignIn("google");
            }}
            className="h-10.5 w-full justify-center gap-2.5 rounded-xl border-border/70 bg-card/80 font-medium text-xs text-foreground shadow-2xs hover:bg-muted/50"
          >
            {loadingProvider === "google" ? (
              <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
            ) : (
              <GoogleIcon className="size-4" />
            )}
            <span>Continue with Google</span>
          </Button>
        )}

        {providers.includes("github") && (
          <Button
            type="button"
            variant="outline"
            disabled={loadingProvider !== null}
            onClick={() => {
              void handleOAuthSignIn("github");
            }}
            className="h-10.5 w-full justify-center gap-2.5 rounded-xl border-border/70 bg-card/80 font-medium text-xs text-foreground shadow-2xs hover:bg-muted/50"
          >
            {loadingProvider === "github" ? (
              <Loader2Icon className="size-4 animate-spin text-muted-foreground" />
            ) : (
              <GitHubIcon className="size-4" />
            )}
            <span>Continue with GitHub</span>
          </Button>
        )}

        {providers.includes("apple") && (
          <Button
            type="button"
            variant="outline"
            disabled={loadingProvider !== null}
            onClick={() => {
              void handleOAuthSignIn("apple");
            }}
            className="h-10.5 w-full justify-center gap-2.5 rounded-xl border-border/70 bg-card/80 font-medium text-xs text-foreground shadow-2xs hover:bg-muted/50"
          >
            <AppleIcon className="size-4" />
            <span>Continue with Apple</span>
          </Button>
        )}
      </div>
    </div>
  );
}
