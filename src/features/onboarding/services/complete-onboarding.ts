"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import {
  createProtectedAction,
  type AuthenticatedContext,
} from "@/features/auth/services/action";
import { db, user } from "@/features/db";
import { ActionError } from "@/shared/types/action";

import {
  completeOnboardingSchema,
  type CompleteOnboardingInput,
} from "../config/onboarding";
import type { OnboardingUserUpdatePayload } from "../types/onboarding";

export const completeOnboardingAction = createProtectedAction({
  schema: completeOnboardingSchema,
  handler: async ({
    input,
    ctx,
  }: {
    input: CompleteOnboardingInput;
    ctx: AuthenticatedContext;
  }) => {
    const updatePayload: OnboardingUserUpdatePayload = {
      onboardingCompleted: true,
      updatedAt: new Date(),
    };

    if (input.username && input.username.length >= 3) {
      const sanitized = input.username.toLowerCase();

      if (sanitized !== ctx.user.username) {
        const existing = await db
          .select({ id: user.id })
          .from(user)
          .where(and(eq(user.username, sanitized), ne(user.id, ctx.user.id)))
          .limit(1);

        if (existing.length > 0) {
          throw new ActionError(
            "This username is already taken. Please choose another.",
            {
              username: ["This username is already taken."],
            },
          );
        }
      }

      updatePayload.username = sanitized;
      updatePayload.displayUsername = sanitized;
    }

    if (input.name && input.name.length > 0) {
      updatePayload.name = input.name;
    }

    if (input.image && input.image.length > 0) {
      updatePayload.image = input.image;
    }

    await db
      .update(user)
      .set(updatePayload)
      .where(eq(user.id, ctx.user.id));

    revalidatePath("/dashboard", "layout");
    revalidatePath("/dashboard/profile");
    revalidatePath("/onboarding");
    revalidatePath("/", "layout");
    revalidatePath("/blog");

    return { completed: true };
  },
});
