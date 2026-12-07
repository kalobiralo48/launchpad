"use client";

import { BellRing, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type JSX } from "react";

import { Badge } from "@/shared/components/ui/badge";
import { Switch } from "@/shared/components/ui/switch";
import { useIsClient } from "@/shared/hooks/use-local-storage-state";
import { env } from "@/shared/lib/env";

import { pwaConfig } from "../config/pwa";
import {
  deletePushSubscriptionAction,
  getVapidPublicKeyAction,
  savePushSubscriptionAction,
} from "../services/pwa-actions";

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function getReadyRegistration(): Promise<ServiceWorkerRegistration> {
  const existing = await navigator.serviceWorker.getRegistration(pwaConfig.scope);
  if (!existing) {
    await navigator.serviceWorker.register(pwaConfig.swPath, {
      scope: pwaConfig.scope,
      updateViaCache: "none",
    });
  }
  return navigator.serviceWorker.ready;
}

async function resolveVapidPublicKey(): Promise<string> {
  const res = await getVapidPublicKeyAction();
  const serverKey = res.success ? res.data.publicKey.trim() : "";
  const key = serverKey || (env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() ?? "");
  if (!key) {
    throw new Error("Push notifications are not configured on the server yet (missing VAPID key).");
  }
  return key;
}

async function createPushSubscription(
  reg: ServiceWorkerRegistration,
  applicationServerKey: Uint8Array<ArrayBuffer>,
): Promise<PushSubscription> {
  try {
    return await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "InvalidStateError") {
      const existing = await reg.pushManager.getSubscription();
      if (existing) {
        await existing.unsubscribe();
        return reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey,
        });
      }
    }
    throw err;
  }
}

async function subscribeDevice(reg: ServiceWorkerRegistration): Promise<void> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error("Notification permission was denied. Please allow notifications in browser settings.");
  }

  const vapidPublicKey = await resolveVapidPublicKey();
  const sub = await createPushSubscription(reg, urlBase64ToUint8Array(vapidPublicKey));

  const subJson = sub.toJSON();
  if (!subJson.endpoint || !subJson.keys?.p256dh || !subJson.keys.auth) {
    throw new Error("Failed to obtain full push subscription keys from browser.");
  }

  const saveRes = await savePushSubscriptionAction({
    endpoint: subJson.endpoint,
    p256dh: subJson.keys.p256dh,
    auth: subJson.keys.auth,
    userAgent: navigator.userAgent,
  });

  if (!saveRes.success) {
    throw new Error(saveRes.error);
  }
}

async function unsubscribeDevice(reg: ServiceWorkerRegistration): Promise<void> {
  const existingSub = await reg.pushManager.getSubscription();
  if (existingSub) {
    const endpoint = existingSub.endpoint;
    await existingSub.unsubscribe();
    await deletePushSubscriptionAction({ endpoint });
  }
}

function checkPushSupport(): boolean {
  return "serviceWorker" in navigator && "PushManager" in window;
}

function formatPushSubscriptionError(err: unknown): string {
  const rawMessage = err instanceof Error ? err.message : "Failed to update push notification subscription.";
  const isPushServiceBlocked =
    (err instanceof DOMException && err.name === "AbortError") ||
    rawMessage.toLowerCase().includes("push service error");

  if (!isPushServiceBlocked) {
    return rawMessage;
  }

  const isBrave = typeof navigator !== "undefined" && "brave" in navigator;
  if (isBrave) {
    return "Push service rejected registration. In Brave, open brave://settings/privacy and turn ON \"Use Google services for push messaging\", then reload and try again.";
  }

  return "Push service unreachable (\"Registration failed - push service error\"). Ensure you are not in Private/Incognito mode, push messaging is enabled in browser privacy settings, and network/VPN isn't blocking FCM.";
}

function PushDeviceStatusBadge({ isSubscribed }: { isSubscribed: boolean }): JSX.Element {
  if (isSubscribed) {
    return (
      <Badge
        variant="secondary"
        className="border-0 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400"
      >
        Active on this device
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="px-2 py-0.5 text-[10px] text-muted-foreground">
      Inactive
    </Badge>
  );
}

export function SettingsPushNotificationSection(): JSX.Element | null {
  const router = useRouter();
  const isClient = useIsClient();
  const isSupported = isClient && checkPushSupport();
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!pwaConfig.enabled || !isClient || !checkPushSupport()) {
      return;
    }

    const syncSubscriptionState = (): void => {
      void getReadyRegistration()
        .then(async (reg) => {
          const sub = await reg.pushManager.getSubscription();
          setIsSubscribed(Boolean(sub));
        })
        .catch(() => {
          setIsSubscribed(false);
        })
        .finally(() => {
          setIsLoading(false);
        });
    };

    syncSubscriptionState();

    const handleVisibility = (): void => {
      if (document.visibilityState === "visible") {
        syncSubscriptionState();
      }
    };

    window.addEventListener("focus", syncSubscriptionState);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("focus", syncSubscriptionState);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [isClient]);

  if (!pwaConfig.enabled) {
    return null;
  }

  async function handleToggle(checked: boolean): Promise<void> {
    setError(null);
    setIsLoading(true);

    try {
      const reg = await getReadyRegistration();
      if (checked) {
        await subscribeDevice(reg);
        setIsSubscribed(true);
      } else {
        await unsubscribeDevice(reg);
        setIsSubscribed(false);
      }
      router.refresh();
    } catch (err: unknown) {
      setError(formatPushSubscriptionError(err));
    } finally {
      setIsLoading(false);
    }
  }

  function renderStatusControl(): JSX.Element {
    if (!isClient || (isSupported && isLoading)) {
      return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
    }
    if (isSupported) {
      return (
        <Switch
          checked={isSubscribed}
          onCheckedChange={(checked) => { void handleToggle(checked); }}
          aria-label="Toggle device push notifications"
        />
      );
    }
    return (
      <Badge variant="outline" className="text-xs text-muted-foreground">
        Unsupported browser
      </Badge>
    );
  }

  return (
    <section className="space-y-3">
      <div className="font-secondary space-y-0.5 px-0.5">
        <h3 className="flex items-center gap-2 font-medium text-foreground">
          <BellRing className="size-4 text-primary" strokeWidth={2.4} />
          <span>Push Device</span>
        </h3>
        <p className="text-xs text-muted-foreground">
          Manage real-time browser push delivery for this device.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs">
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted/50 text-foreground">
              <BellRing className="size-4" />
            </div>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-foreground sm:text-sm">
                  Browser Push Notifications
                </span>
                <PushDeviceStatusBadge isSubscribed={isSubscribed} />
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Receive instant desktop or mobile push notifications even when the browser tab is closed.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {renderStatusControl()}
          </div>
        </div>

        {error ? (
          <div className="border-t border-border/50 bg-destructive/5 px-5 py-3 text-xs leading-relaxed text-destructive">
            {error}
          </div>
        ) : null}
      </div>
    </section>
  );
}
