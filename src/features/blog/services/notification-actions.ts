"use server";

import { createHmac, timingSafeEqual } from "node:crypto";

import { and, count, eq, inArray, isNotNull, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createProtectedAction } from "@/features/auth/services/action";
import { getSession } from "@/features/auth/services/session";
import { db, pushSubscription, user } from "@/features/db";
import { blogCategory } from "@/features/db/schemas/blog";
import { sendBlogPublishedEmail } from "@/features/email";
import { env } from "@/shared/lib/env";
import { dispatchWebPushBatch } from "@/shared/lib/web-push";

const toggleSubscriptionSchema = z.object({
  subscribed: z.boolean(),
});

export interface PublishAudienceCounts {
  emailSubscriberCount: number;
  pushDeviceCount: number;
}

export interface DispatchBlogNotificationsParams {
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: string | null;
  categoryId?: string | null;
  readingTimeMinutes: number;
  publishedAt: Date;
  authorId: string;
  authorName: string;
  authorImage?: string | null;
  sendPush: boolean;
  sendEmail: boolean;
}

function signUserId(userId: string): string {
  return createHmac("sha256", env.BETTER_AUTH_SECRET)
    .update(userId)
    .digest("base64url");
}

function createUnsubscribeToken(userId: string): string {
  const encodedId = Buffer.from(userId, "utf8").toString("base64url");
  const signature = signUserId(userId);
  return `${encodedId}.${signature}`;
}

function verifyUnsubscribeToken(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return null;
  }

  let userId: string;
  try {
    userId = Buffer.from(parts[0], "base64url").toString("utf8");
  } catch {
    return null;
  }

  if (!userId) {
    return null;
  }

  const expectedSig = Buffer.from(signUserId(userId), "utf8");
  const actualSig = Buffer.from(parts[1], "utf8");

  if (expectedSig.length !== actualSig.length) {
    return null;
  }

  return timingSafeEqual(expectedSig, actualSig) ? userId : null;
}

export async function unsubscribeByToken(
  token: string,
): Promise<{ success: boolean; email?: string }> {
  const userId = verifyUnsubscribeToken(token);
  if (!userId) {
    return { success: false };
  }

  const updated = await db
    .update(user)
    .set({ blogEmailSubscribed: false, updatedAt: new Date() })
    .where(eq(user.id, userId))
    .returning({ email: user.email });

  if (updated.length === 0 || !updated[0]) {
    return { success: false };
  }

  return { success: true, email: updated[0].email };
}

export async function getBlogEmailSubscriptionStatus(): Promise<boolean> {
  const current = await getSession();
  if (!current?.user) {
    return false;
  }

  const rows = await db
    .select({ blogEmailSubscribed: user.blogEmailSubscribed })
    .from(user)
    .where(eq(user.id, current.user.id))
    .limit(1);

  return rows[0]?.blogEmailSubscribed ?? false;
}

export const toggleBlogEmailSubscriptionAction = createProtectedAction({
  schema: toggleSubscriptionSchema,
  handler: async ({ input, ctx }) => {
    await db
      .update(user)
      .set({ blogEmailSubscribed: input.subscribed, updatedAt: new Date() })
      .where(eq(user.id, ctx.user.id));

    revalidatePath("/blog");
    revalidatePath("/dashboard/settings");

    return { subscribed: input.subscribed };
  },
});

export const getPublishAudienceCountsAction = createProtectedAction({
  handler: async ({ ctx }): Promise<PublishAudienceCounts> => {
    const [emailRows, pushRows] = await Promise.all([
      db
        .select({ value: count() })
        .from(user)
        .where(
          and(
            eq(user.emailVerified, true),
            eq(user.blogEmailSubscribed, true),
            ne(user.id, ctx.user.id),
          ),
        ),
      db
        .select({ value: count() })
        .from(pushSubscription)
        .where(
          and(
            isNotNull(pushSubscription.userId),
            ne(pushSubscription.userId, ctx.user.id),
          ),
        ),
    ]);

    return {
      emailSubscriberCount: emailRows[0]?.value ?? 0,
      pushDeviceCount: pushRows[0]?.value ?? 0,
    };
  },
});

async function sendBlogPushAlerts(
  params: DispatchBlogNotificationsParams,
): Promise<void> {
  const subscriptions = await db
    .select({
      id: pushSubscription.id,
      endpoint: pushSubscription.endpoint,
      p256dh: pushSubscription.p256dh,
      auth: pushSubscription.auth,
    })
    .from(pushSubscription)
    .where(
      and(
        isNotNull(pushSubscription.userId),
        ne(pushSubscription.userId, params.authorId),
      ),
    );

  if (subscriptions.length === 0) {
    return;
  }

  const pushBody =
    params.excerpt.trim() || `New article by ${params.authorName}`;

  const result = await dispatchWebPushBatch(subscriptions, {
    title: params.title,
    body: pushBody,
    url: `/blog/${params.slug}`,
    icon: params.coverImage ?? "/favicon.ico",
  });

  if (result.expiredSubscriptionIds.length > 0) {
    await db
      .delete(pushSubscription)
      .where(inArray(pushSubscription.id, result.expiredSubscriptionIds));
  }
}

async function resolveCategoryName(categoryId?: string | null): Promise<string | null> {
  if (!categoryId) {
    return null;
  }
  const rows = await db
    .select({ name: blogCategory.name })
    .from(blogCategory)
    .where(eq(blogCategory.id, categoryId))
    .limit(1);

  return rows[0]?.name ?? null;
}

async function sendBlogEmailAlerts(
  params: DispatchBlogNotificationsParams,
): Promise<void> {
  const recipients = await db
    .select({ id: user.id, email: user.email })
    .from(user)
    .where(
      and(
        eq(user.emailVerified, true),
        eq(user.blogEmailSubscribed, true),
        ne(user.id, params.authorId),
      ),
    );

  if (recipients.length === 0) {
    return;
  }

  const categoryName = await resolveCategoryName(params.categoryId);
  const baseUrl = (env.NEXT_PUBLIC_APP_URL ?? env.BETTER_AUTH_URL).replace(
    /\/$/,
    "",
  );
  const articleUrl = `${baseUrl}/blog/${params.slug}`;
  const settingsUrl = `${baseUrl}/dashboard/settings`;
  const publishedDate = params.publishedAt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const BATCH_SIZE = 10;
  for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
    const batch = recipients.slice(i, i + BATCH_SIZE);
    await Promise.allSettled(
      batch.map(async (recipient) => {
        const token = createUnsubscribeToken(recipient.id);
        return sendBlogPublishedEmail({
          to: recipient.email,
          recipientEmail: recipient.email,
          title: params.title,
          excerpt: params.excerpt,
          articleUrl,
          unsubscribeUrl: `${baseUrl}/blog/unsubscribe?token=${encodeURIComponent(token)}`,
          settingsUrl,
          authorName: params.authorName,
          authorAvatarUrl: params.authorImage,
          coverImageUrl: params.coverImage,
          categoryName,
          readingTimeMinutes: params.readingTimeMinutes,
          publishedDate,
        });
      }),
    );
  }
}

export async function dispatchBlogPublishNotifications(
  params: DispatchBlogNotificationsParams,
): Promise<void> {
  const tasks: Promise<void>[] = [];

  if (params.sendPush) {
    tasks.push(sendBlogPushAlerts(params));
  }
  if (params.sendEmail) {
    tasks.push(sendBlogEmailAlerts(params));
  }

  await Promise.allSettled(tasks);
}
