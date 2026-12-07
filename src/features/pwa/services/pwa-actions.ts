"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createProtectedAction } from "@/features/auth/services/action";
import { db, pushSubscription } from "@/features/db";
import {
  configureWebPushEnv,
  dispatchWebPushBatch,
  type WebPushSubscriptionRecord,
} from "@/shared/lib/web-push";
import { ActionError } from "@/shared/types/action";

import { pushSubscriptionSchema, sendPushSchema } from "../types/pwa";

import { isUserAdmin } from "./admin-check";

export const getVapidPublicKeyAction = createProtectedAction({
  handler: async () => {
    await Promise.resolve();
    return {
      publicKey:
        process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ??
        process.env.VAPID_PUBLIC_KEY ??
        "",
    };
  },
});

export const savePushSubscriptionAction = createProtectedAction({
  schema: pushSubscriptionSchema,
  handler: async ({ input, ctx }) => {
    const existing = await db
      .select({ id: pushSubscription.id })
      .from(pushSubscription)
      .where(eq(pushSubscription.endpoint, input.endpoint))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(pushSubscription)
        .set({
          userId: ctx.user.id,
          p256dh: input.p256dh,
          auth: input.auth,
          userAgent: input.userAgent ?? null,
          updatedAt: new Date(),
        })
        .where(eq(pushSubscription.endpoint, input.endpoint));
    } else {
      await db.insert(pushSubscription).values({
        id: crypto.randomUUID(),
        userId: ctx.user.id,
        endpoint: input.endpoint,
        p256dh: input.p256dh,
        auth: input.auth,
        userAgent: input.userAgent ?? null,
      });
    }

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard/blogs");
    return { success: true };
  },
});

export const deletePushSubscriptionAction = createProtectedAction({
  schema: z.object({ endpoint: z.url() }),
  handler: async ({ input, ctx }) => {
    await db
      .delete(pushSubscription)
      .where(
        and(
          eq(pushSubscription.endpoint, input.endpoint),
          eq(pushSubscription.userId, ctx.user.id),
        ),
      );

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard/blogs");
    return { success: true };
  },
});

async function sendAndCleanupExpired(
  subscriptions: WebPushSubscriptionRecord[],
  input: z.infer<typeof sendPushSchema>,
): Promise<{ sentCount: number; total: number }> {
  const result = await dispatchWebPushBatch(subscriptions, {
    title: input.title,
    body: input.body,
    url: input.url ?? "/dashboard",
    icon: input.icon ?? "/favicon.ico",
  });

  if (result.expiredSubscriptionIds.length > 0) {
    await db
      .delete(pushSubscription)
      .where(inArray(pushSubscription.id, result.expiredSubscriptionIds));
  }

  return { sentCount: result.sentCount, total: subscriptions.length };
}

export const sendTestPushAction = createProtectedAction({
  schema: sendPushSchema,
  handler: async ({ input, ctx }) => {
    if (!configureWebPushEnv()) {
      throw new ActionError(
        "VAPID keys are not configured. Please add VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY to your .env file.",
      );
    }

    const subscriptions = await db
      .select({
        id: pushSubscription.id,
        endpoint: pushSubscription.endpoint,
        p256dh: pushSubscription.p256dh,
        auth: pushSubscription.auth,
      })
      .from(pushSubscription)
      .where(eq(pushSubscription.userId, ctx.user.id));

    if (subscriptions.length === 0) {
      throw new ActionError(
        "No active push subscriptions found on your account. Please enable notifications on this device first.",
      );
    }

    return sendAndCleanupExpired(subscriptions, input);
  },
});

export const broadcastPushAction = createProtectedAction({
  schema: sendPushSchema,
  handler: async ({ input, ctx }) => {
    if (!isUserAdmin(ctx.user)) {
      throw new ActionError(
        "Unauthorized. Only administrators can broadcast push notifications.",
      );
    }

    if (!configureWebPushEnv()) {
      throw new ActionError(
        "VAPID keys are not configured. Please add VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY to your .env file.",
      );
    }

    const subscriptions = await db
      .select({
        id: pushSubscription.id,
        endpoint: pushSubscription.endpoint,
        p256dh: pushSubscription.p256dh,
        auth: pushSubscription.auth,
      })
      .from(pushSubscription);

    if (subscriptions.length === 0) {
      throw new ActionError("No registered push subscribers in the system yet.");
    }

    return sendAndCleanupExpired(subscriptions, input);
  },
});
