"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import {
  createProtectedAction,
  type AuthenticatedContext,
} from "@/features/auth/services/action";
import { db } from "@/features/db";
import { blogCategory } from "@/features/db/schemas/blog";
import { ActionError } from "@/shared/types/action";

import { createCategorySchema, type CreateCategoryInput } from "../config/blog";
import { slugify } from "../utils/slugify";

function toNullable(val?: string): string | null {
  if (!val || val.trim().length === 0) {
    return null;
  }
  return val.trim();
}

export const createCategoryAction = createProtectedAction({
  schema: createCategorySchema,
  handler: async ({
    input,
  }: {
    input: CreateCategoryInput;
    ctx: AuthenticatedContext;
  }) => {
    const rawSlug = input.slug?.trim() ? input.slug : input.name;
    const finalSlug = slugify(rawSlug);

    const existing = await db
      .select({ id: blogCategory.id })
      .from(blogCategory)
      .where(eq(blogCategory.slug, finalSlug))
      .limit(1);

    if (existing.length > 0) {
      throw new ActionError("A category with this name or slug already exists", {
        slug: ["Category slug already exists"],
      });
    }

    const id = crypto.randomUUID();
    const now = new Date();

    await db.insert(blogCategory).values({
      id,
      name: input.name,
      slug: finalSlug,
      description: toNullable(input.description),
      icon: toNullable(input.icon),
      color: toNullable(input.color),
      createdAt: now,
      updatedAt: now,
    });

    revalidatePath("/blog");
    revalidatePath("/dashboard/blogs");
    revalidatePath("/dashboard/blogs/new");
    revalidatePath("/dashboard/blogs/[id]/edit", "page");
    revalidatePath("/sitemap.xml");

    return {
      id,
      slug: finalSlug,
    };
  },
});
