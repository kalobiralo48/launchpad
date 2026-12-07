"use server";

import { and, desc, eq, gt, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createProtectedAction } from "@/features/auth/services/action";
import { getSession } from "@/features/auth/services/session";
import { db, session } from "@/features/db";
import { ActionError } from "@/shared/types/action";

import type { ActiveSessionItem } from "../types/profile";
import { parseUserAgent } from "../utils/user-agent";

export async function getActiveSessions(): Promise<ActiveSessionItem[]> {
  const current = await getSession();
  if (!current?.user) {
    return [];
  }

  const activeSessions = await db
    .select({
      id: session.id,
      token: session.token,
      ipAddress: session.ipAddress,
      userAgent: session.userAgent,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
    })
    .from(session)
    .where(and(eq(session.userId, current.user.id), gt(session.expiresAt, new Date())))
    .orderBy(desc(session.createdAt));

  return activeSessions.map((s) => {
    const ua = parseUserAgent(s.userAgent);
    const isCurrent = s.id === current.session.id || s.token === current.session.token;

    return {
      id: s.id,
      ipAddress: s.ipAddress,
      userAgent: s.userAgent,
      createdAt: s.createdAt,
      expiresAt: s.expiresAt,
      isCurrent,
      browser: ua.browser,
      os: ua.os,
      isMobile: ua.isMobile,
    };
  });
}

const revokeSessionSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
});

export const revokeSessionAction = createProtectedAction({
  schema: revokeSessionSchema,
  handler: async ({ input, ctx }) => {
    if (input.sessionId === ctx.session.id) {
      throw new ActionError("Cannot revoke current active session. Use sign out instead.");
    }

    await db
      .delete(session)
      .where(and(eq(session.id, input.sessionId), eq(session.userId, ctx.user.id)));

    revalidatePath("/dashboard/profile");
    return { revokedId: input.sessionId };
  },
});

export const revokeOtherSessionsAction = createProtectedAction({
  handler: async ({ ctx }) => {
    await db
      .delete(session)
      .where(and(eq(session.userId, ctx.user.id), ne(session.id, ctx.session.id)));

    revalidatePath("/dashboard/profile");
    return { success: true };
  },
});
