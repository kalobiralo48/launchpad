"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { z } from "zod";

import { auth } from "@/features/auth/config/auth";
import { createProtectedAction } from "@/features/auth/services/action";
import { account, db, user } from "@/features/db";
import { ActionError } from "@/shared/types/action";

import { updateProfileSchema } from "../types/profile";

export const updateProfileAction = createProtectedAction({
  schema: updateProfileSchema,
  handler: async ({ input, ctx }) => {
    const normalizedUsername = input.username.toLowerCase();

    const existing = await db
      .select({ id: user.id })
      .from(user)
      .where(and(eq(user.username, normalizedUsername), ne(user.id, ctx.user.id)))
      .limit(1);

    if (existing.length > 0) {
      throw new ActionError("This username is already taken. Please choose another.");
    }

    await db
      .update(user)
      .set({
        name: input.name,
        username: normalizedUsername,
        displayUsername: input.username,
        image: input.image ?? null,
        bannerImage: input.bannerImage ?? null,
        updatedAt: new Date(),
      })
      .where(eq(user.id, ctx.user.id));

    revalidatePath("/dashboard/profile");
    revalidatePath("/dashboard", "layout");
    revalidatePath("/blog");
    revalidatePath("/blog/[slug]", "page");

    return {
      name: input.name,
      username: normalizedUsername,
      image: input.image ?? null,
      bannerImage: input.bannerImage ?? null,
    };
  },
});

export const deleteAccountAction = createProtectedAction({
  handler: async ({ ctx }) => {
    await db.delete(user).where(eq(user.id, ctx.user.id));

    const cookieStore = await cookies();
    cookieStore.delete("better-auth.session_token");
    cookieStore.delete("better-auth.session_data");
    cookieStore.delete("__Secure-better-auth.session_token");
    cookieStore.delete("__Secure-better-auth.session_data");

    revalidatePath("/", "layout");
    return { deleted: true };
  },
});

export async function checkUserHasPassword(userId: string): Promise<boolean> {
  const accounts = await db
    .select({ password: account.password })
    .from(account)
    .where(eq(account.userId, userId));

  return accounts.some((a) => Boolean(a.password && a.password.length > 0));
}

export const sendVerificationOtpAction = createProtectedAction({
  handler: async ({ ctx }) => {
    const reqHeaders = await headers();
    await auth.api.sendVerificationOTP({
      headers: reqHeaders,
      body: {
        email: ctx.user.email,
        type: "email-verification",
      },
    });

    return { success: true };
  },
});

export const verifyOtpAction = createProtectedAction({
  schema: z.object({
    otp: z.string().length(6, "Verification code must be 6 digits"),
  }),
  handler: async ({ input, ctx }) => {
    const reqHeaders = await headers();
    try {
      await auth.api.verifyEmailOTP({
        headers: reqHeaders,
        body: {
          email: ctx.user.email,
          otp: input.otp,
        },
      });
      return { success: true };
    } catch {
      throw new ActionError("Invalid or expired verification code.");
    }
  },
});

export const setAccountPasswordAction = createProtectedAction({
  schema: z.object({
    newPassword: z.string().min(8, "New password must be at least 8 characters long"),
    otp: z.string().length(6, "Verification code must be 6 digits"),
  }),
  handler: async ({ input, ctx }) => {
    const reqHeaders = await headers();

    try {
      await auth.api.verifyEmailOTP({
        headers: reqHeaders,
        body: {
          email: ctx.user.email,
          otp: input.otp,
        },
      });
    } catch {
      throw new ActionError("Invalid or expired verification code.");
    }

    await auth.api.setPassword({
      headers: reqHeaders,
      body: {
        newPassword: input.newPassword,
      },
    });

    revalidatePath("/dashboard/profile");
    revalidatePath("/dashboard/settings");
    return { success: true };
  },
});

export async function getUserConnectedAccounts(userId: string): Promise<string[]> {
  const accounts = await db
    .select({ providerId: account.providerId })
    .from(account)
    .where(eq(account.userId, userId));

  return accounts.map((a) => a.providerId);
}

const unlinkAccountSchema = z.object({
  providerId: z.enum(["google", "github", "vercel"]),
});

export const unlinkAccountAction = createProtectedAction({
  schema: unlinkAccountSchema,
  handler: async ({ input, ctx }) => {
    const accounts = await db
      .select({ providerId: account.providerId, password: account.password })
      .from(account)
      .where(eq(account.userId, ctx.user.id));

    const hasPassword = accounts.some((a) => Boolean(a.password && a.password.length > 0));
    const oauthAccounts = accounts.filter((a) => a.providerId !== "credential");

    if (!hasPassword && oauthAccounts.length <= 1) {
      throw new ActionError("Cannot unlink your only sign-in method. Please set a password first.");
    }

    await db
      .delete(account)
      .where(and(eq(account.userId, ctx.user.id), eq(account.providerId, input.providerId)));

    revalidatePath("/dashboard/profile");
    revalidatePath("/dashboard/settings");
    return { success: true };
  },
});
