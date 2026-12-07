"use server";

import { and, desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createProtectedAction } from "@/features/auth/services/action";
import { getSession } from "@/features/auth/services/session";
import { account, db, passkey, user } from "@/features/db";
import { ActionError } from "@/shared/types/action";

import type { ConnectedAccountItem, UserPasskeyItem } from "../types/settings";

export async function getUserAccounts(): Promise<ConnectedAccountItem[]> {
  const current = await getSession();
  if (!current?.user) return [];

  const accounts = await db
    .select({
      id: account.id,
      providerId: account.providerId,
      createdAt: account.createdAt,
    })
    .from(account)
    .where(eq(account.userId, current.user.id));

  return accounts;
}

export async function getUserPasskeys(): Promise<UserPasskeyItem[]> {
  const current = await getSession();
  if (!current?.user) return [];

  const passkeys = await db
    .select({
      id: passkey.id,
      name: passkey.name,
      deviceType: passkey.deviceType,
      createdAt: passkey.createdAt,
    })
    .from(passkey)
    .where(eq(passkey.userId, current.user.id))
    .orderBy(desc(passkey.createdAt));

  return passkeys;
}

const unlinkAccountSchema = z.object({
  providerId: z.string().min(1),
});

export const unlinkAccountAction = createProtectedAction({
  schema: unlinkAccountSchema,
  handler: async ({ input, ctx }) => {
    // Check all accounts user has
    const userAccounts = await db
      .select({ id: account.id, providerId: account.providerId, password: account.password })
      .from(account)
      .where(eq(account.userId, ctx.user.id));

    if (userAccounts.length <= 1) {
      throw new ActionError("Cannot disconnect your only authentication method.");
    }

    await db
      .delete(account)
      .where(and(eq(account.providerId, input.providerId), eq(account.userId, ctx.user.id)));

    revalidatePath("/dashboard/settings");
    revalidatePath("/dashboard/profile");
    return { providerId: input.providerId };
  },
});

const deletePasskeySchema = z.object({
  passkeyId: z.string().min(1),
});

export const deletePasskeyAction = createProtectedAction({
  schema: deletePasskeySchema,
  handler: async ({ input, ctx }) => {
    await db
      .delete(passkey)
      .where(and(eq(passkey.id, input.passkeyId), eq(passkey.userId, ctx.user.id)));

    revalidatePath("/dashboard/settings");
    return { passkeyId: input.passkeyId };
  },
});

export async function getUserBlogEmailSubscription(): Promise<boolean> {
  const current = await getSession();
  if (!current?.user) return false;

  const rows = await db
    .select({ blogEmailSubscribed: user.blogEmailSubscribed })
    .from(user)
    .where(eq(user.id, current.user.id))
    .limit(1);

  return rows[0]?.blogEmailSubscribed ?? false;
}

const updateBlogEmailSubscriptionSchema = z.object({
  subscribed: z.boolean(),
});

export const updateBlogEmailSubscriptionAction = createProtectedAction({
  schema: updateBlogEmailSubscriptionSchema,
  handler: async ({ input, ctx }) => {
    await db
      .update(user)
      .set({ blogEmailSubscribed: input.subscribed, updatedAt: new Date() })
      .where(eq(user.id, ctx.user.id));

    revalidatePath("/dashboard/settings");
    revalidatePath("/blog");
    return { subscribed: input.subscribed };
  },
});
