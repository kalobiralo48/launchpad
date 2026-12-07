"use client";

import { Download, Smartphone } from "lucide-react";
import { useEffect, useState, type JSX } from "react";

import { Button } from "@/shared/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";

import { pwaConfig } from "../config/pwa";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function isInstallPrompt(e: Event): e is BeforeInstallPromptEvent {
  return "prompt" in e;
}

export function PwaInstallPrompt(): JSX.Element | null {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    if (!pwaConfig.enabled) return;

    if (window.matchMedia("(display-mode: standalone)").matches) {
      return;
    }

    const handleBeforeInstallPrompt = (e: Event): void => {
      e.preventDefault();
      if (isInstallPrompt(e)) {
        setDeferredPrompt(e);
      }
    };

    const handleAppInstalled = (): void => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (!pwaConfig.enabled || isInstalled || !deferredPrompt) {
    return null;
  }

  async function handleInstall(): Promise<void> {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  }

  return (
    <Card className="rounded-2xl border-border/60 bg-card shadow-xs">
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <CardTitle className="font-secondary text-lg font-semibold flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-primary" />
              Install Application
            </CardTitle>
            <CardDescription>
              Install Launchpad as a standalone desktop or mobile web app for fast offline access.
            </CardDescription>
          </div>

          <Button
            type="button"
            size="sm"
            onClick={() => { void handleInstall(); }}
            className="gap-1.5 self-start sm:self-auto rounded-full bg-primary px-4 text-xs text-primary-foreground hover:bg-primary/90"
          >
            <Download className="h-3.5 w-3.5" />
            Install App
          </Button>
        </div>
      </CardHeader>
    </Card>
  );
}
