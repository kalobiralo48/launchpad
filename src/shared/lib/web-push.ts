import { sendNotification, setVapidDetails } from "web-push";

export interface WebPushSubscriptionRecord {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface WebPushPayload {
  title: string;
  body: string;
  url: string;
  icon?: string;
  timestamp?: number;
}

export interface WebPushDispatchResult {
  sentCount: number;
  expiredSubscriptionIds: string[];
}

export function configureWebPushEnv(): boolean {
  const publicKey =
    process.env.VAPID_PUBLIC_KEY ?? process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT ?? "mailto:admin@starterkit.local";

  if (!publicKey || !privateKey) {
    return false;
  }

  setVapidDetails(subject, publicKey, privateKey);
  return true;
}

function hasExpiredStatusCode(err: unknown): boolean {
  if (typeof err !== "object" || err === null || !("statusCode" in err)) {
    return false;
  }
  return err.statusCode === 404 || err.statusCode === 410;
}

export async function dispatchWebPushBatch(
  subscriptions: WebPushSubscriptionRecord[],
  payload: WebPushPayload,
): Promise<WebPushDispatchResult> {
  if (!configureWebPushEnv() || subscriptions.length === 0) {
    return { sentCount: 0, expiredSubscriptionIds: [] };
  }

  const payloadString = JSON.stringify({
    ...payload,
    icon: payload.icon ?? "/favicon.ico",
    timestamp: payload.timestamp ?? Date.now(),
  });

  let sentCount = 0;
  const expiredSubscriptionIds: string[] = [];

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          payloadString,
        );
        sentCount += 1;
      } catch (err: unknown) {
        if (hasExpiredStatusCode(err)) {
          expiredSubscriptionIds.push(sub.id);
        }
      }
    }),
  );

  return { sentCount, expiredSubscriptionIds };
}
