import { db } from "@/features/db";
import { blogCategory } from "@/features/db/schemas/blog";

import { defaultBlogCategories } from "../config/blog";

/**
 * Seeds default blog categories if none exist in the database.
 */
export async function seedBlogCategories(): Promise<void> {
  const existing = await db.select({ id: blogCategory.id }).from(blogCategory).limit(1);

  if (existing.length > 0) {
    return;
  }

  const now = new Date();
  const rows = defaultBlogCategories.map((cat) => ({
    id: crypto.randomUUID(),
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    icon: cat.icon,
    color: cat.color,
    createdAt: now,
    updatedAt: now,
  }));

  await db.insert(blogCategory).values(rows);
}
