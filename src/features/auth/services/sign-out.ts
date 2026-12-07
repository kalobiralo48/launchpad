"use server";

import { redirect } from "next/navigation";

import { signOut } from "./email-pass-auth";

/**
 * Server action to sign out the authenticated user and redirect to home.
 */
export async function signOutAction(): Promise<void> {
  await signOut();
  redirect("/");
}
