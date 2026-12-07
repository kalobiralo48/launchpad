import { headers } from "next/headers";

import { auth } from "../config/auth";
import type { User } from "../types/auth";

export async function getSession(): ReturnType<typeof auth.api.getSession> {
  try {
    const reqHeaders = await headers();
    return await auth.api.getSession({
      headers: reqHeaders,
    });
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();
  return session?.user ?? null;
}

export async function requireAuth(): Promise<
  NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>
> {
  const session = await getSession();

  if (!session?.user) {
    throw new Error("Unauthorized: authentication required");
  }

  return session;
}
