"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { after } from "next/server";

import {
  createProtectedAction,
  type AuthenticatedContext,
} from "@/features/auth/services/action";
import { db } from "@/features/db";
import { blogPost, blogPostTag, blogTag } from "@/features/db/schemas/blog";
import { ActionError } from "@/shared/types/action";

import {
  createBlogPostSchema,
  deleteBlogPostSchema,
  updateBlogPostSchema,
  type CreateBlogPostInput,
  type DeleteBlogPostInput,
  type UpdateBlogPostInput,
} from "../config/blog";
import { calculateReadingTime } from "../utils/reading-time";
import { slugify } from "../utils/slugify";

import { dispatchBlogPublishNotifications } from "./notification-actions";

function toNullable(val?: string | null): string | null {
  if (!val || val.trim().length === 0) {
    return null;
  }
  return val.trim();
}

function resolvePublishedAt(
  status: "draft" | "published" | "scheduled",
  rawDate: string | null | undefined,
  fallbackNow: Date,
): Date | null {
  if (status !== "published") {
    return null;
  }
  if (rawDate) {
    return new Date(rawDate);
  }
  return fallbackNow;
}

async function ensureUniqueSlug(
  baseSlug: string,
  excludeId?: string,
): Promise<string> {
  const candidate = slugify(baseSlug) || "untitled-post";

  for (let counter = 0; counter < 1000; counter += 1) {
    const testSlug = counter === 0 ? candidate : `${candidate}-${counter}`;
    const conditions = [eq(blogPost.slug, testSlug)];
    if (excludeId) {
      conditions.push(ne(blogPost.id, excludeId));
    }

    const existing = await db
      .select({ id: blogPost.id })
      .from(blogPost)
      .where(and(...conditions))
      .limit(1);

    if (existing.length === 0) {
      return testSlug;
    }
  }

  return `${candidate}-${crypto.randomUUID().slice(0, 8)}`;
}

async function syncPostTags(postId: string, rawTagNames: string[]): Promise<void> {
  await db.delete(blogPostTag).where(eq(blogPostTag.postId, postId));

  const cleanTags = Array.from(
    new Set(
      rawTagNames
        .map((t) => t.trim())
        .filter((t) => t.length > 0 && t.length <= 40),
    ),
  );

  if (cleanTags.length === 0) {
    return;
  }

  for (const tagName of cleanTags) {
    const tagSlug = slugify(tagName);
    const existing = await db
      .select({ id: blogTag.id })
      .from(blogTag)
      .where(eq(blogTag.slug, tagSlug))
      .limit(1);

    let tagId: string;
    if (existing.length > 0 && existing[0]) {
      tagId = existing[0].id;
    } else {
      tagId = crypto.randomUUID();
      const now = new Date();
      await db.insert(blogTag).values({
        id: tagId,
        name: tagName,
        slug: tagSlug,
        createdAt: now,
        updatedAt: now,
      });
    }

    await db.insert(blogPostTag).values({
      postId,
      tagId,
    });
  }
}

function schedulePublishNotifications({
  input,
  finalSlug,
  readingTime,
  publishedAt,
  ctx,
}: {
  input: CreateBlogPostInput;
  finalSlug: string;
  readingTime: number;
  publishedAt: Date | null;
  ctx: AuthenticatedContext;
}): void {
  if (input.status !== "published") {
    return;
  }
  if (!input.notifyPush && !input.notifyEmail) {
    return;
  }

  after(async () => {
    await dispatchBlogPublishNotifications({
      title: input.title,
      slug: finalSlug,
      excerpt: input.excerpt ?? "",
      coverImage: toNullable(input.coverImage),
      categoryId: toNullable(input.categoryId),
      readingTimeMinutes: readingTime,
      publishedAt: publishedAt ?? new Date(),
      authorId: ctx.user.id,
      authorName: ctx.user.name || ctx.user.email,
      authorImage: ctx.user.image,
      sendPush: input.notifyPush,
      sendEmail: input.notifyEmail,
    });
  });
}

export const createBlogPostAction = createProtectedAction({
  schema: createBlogPostSchema,
  handler: async ({
    input,
    ctx,
  }: {
    input: CreateBlogPostInput;
    ctx: AuthenticatedContext;
  }) => {
    const targetSlug = input.slug?.trim() ? input.slug : input.title;
    const finalSlug = await ensureUniqueSlug(targetSlug);
    const readingTime = calculateReadingTime(input.content);
    const postId = crypto.randomUUID();
    const now = new Date();
    const publishedAt = resolvePublishedAt(input.status, input.publishedAt, now);

    await db.insert(blogPost).values({
      id: postId,
      title: input.title,
      slug: finalSlug,
      excerpt: toNullable(input.excerpt),
      content: input.content,
      coverImage: toNullable(input.coverImage),
      authorId: ctx.user.id,
      categoryId: toNullable(input.categoryId),
      status: input.status,
      publishedAt,
      readingTimeMinutes: readingTime,
      metaTitle: toNullable(input.metaTitle),
      metaDescription: toNullable(input.metaDescription),
      canonicalUrl: toNullable(input.canonicalUrl),
      ogImage: toNullable(input.ogImage),
      featured: input.featured,
      createdAt: now,
      updatedAt: now,
    });

    if (input.tags.length > 0) {
      await syncPostTags(postId, input.tags);
    }

    revalidatePath("/blog");
    revalidatePath(`/blog/${finalSlug}`);
    revalidatePath("/dashboard/blogs");
    revalidatePath("/dashboard/blogs/new");
    revalidatePath("/feed.xml");
    revalidatePath("/sitemap.xml");

    schedulePublishNotifications({
      input,
      finalSlug,
      readingTime,
      publishedAt,
      ctx,
    });

    return {
      id: postId,
      slug: finalSlug,
      status: input.status,
      readingTimeMinutes: readingTime,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      publishedAt: publishedAt?.toISOString() ?? null,
    };
  },
});

export const updateBlogPostAction = createProtectedAction({
  schema: updateBlogPostSchema,
  handler: async ({
    input,
    ctx,
  }: {
    input: UpdateBlogPostInput;
    ctx: AuthenticatedContext;
  }) => {
    const existing = await db
      .select({
        id: blogPost.id,
        authorId: blogPost.authorId,
        slug: blogPost.slug,
        publishedAt: blogPost.publishedAt,
      })
      .from(blogPost)
      .where(eq(blogPost.id, input.id))
      .limit(1);

    if (existing.length === 0 || !existing[0]) {
      throw new ActionError("Blog post not found");
    }

    if (existing[0].authorId !== ctx.user.id) {
      throw new ActionError("You do not have permission to edit this post");
    }

    const currentPost = existing[0];
    const targetSlug = input.slug?.trim() ? input.slug : currentPost.slug;
    const finalSlug = await ensureUniqueSlug(targetSlug, input.id);

    const readingTime = calculateReadingTime(input.content);
    const now = new Date();
    const publishedAt = resolvePublishedAt(
      input.status,
      input.publishedAt,
      currentPost.publishedAt ?? now,
    );

    await db
      .update(blogPost)
      .set({
        title: input.title,
        slug: finalSlug,
        excerpt: toNullable(input.excerpt),
        content: input.content,
        coverImage: toNullable(input.coverImage),
        categoryId: toNullable(input.categoryId),
        status: input.status,
        publishedAt,
        readingTimeMinutes: readingTime,
        metaTitle: toNullable(input.metaTitle),
        metaDescription: toNullable(input.metaDescription),
        canonicalUrl: toNullable(input.canonicalUrl),
        ogImage: toNullable(input.ogImage),
        featured: input.featured,
        updatedAt: now,
      })
      .where(eq(blogPost.id, input.id));

    await syncPostTags(input.id, input.tags);

    revalidatePath("/blog");
    revalidatePath(`/blog/${finalSlug}`);
    if (currentPost.slug !== finalSlug) {
      revalidatePath(`/blog/${currentPost.slug}`);
    }
    revalidatePath("/dashboard/blogs");
    revalidatePath(`/dashboard/blogs/${input.id}/edit`);
    revalidatePath("/feed.xml");
    revalidatePath("/sitemap.xml");

    schedulePublishNotifications({
      input,
      finalSlug,
      readingTime,
      publishedAt,
      ctx,
    });

    return {
      id: input.id,
      slug: finalSlug,
      status: input.status,
      readingTimeMinutes: readingTime,
      updatedAt: now.toISOString(),
      publishedAt: publishedAt?.toISOString() ?? null,
    };
  },
});

export const deleteBlogPostAction = createProtectedAction({
  schema: deleteBlogPostSchema,
  handler: async ({
    input,
    ctx,
  }: {
    input: DeleteBlogPostInput;
    ctx: AuthenticatedContext;
  }) => {
    const existing = await db
      .select({ id: blogPost.id, authorId: blogPost.authorId, slug: blogPost.slug })
      .from(blogPost)
      .where(eq(blogPost.id, input.id))
      .limit(1);

    if (existing.length === 0 || !existing[0]) {
      throw new ActionError("Blog post not found");
    }

    if (existing[0].authorId !== ctx.user.id) {
      throw new ActionError("You do not have permission to delete this post");
    }

    const postSlug = existing[0].slug;

    await db.delete(blogPost).where(eq(blogPost.id, input.id));

    revalidatePath("/blog");
    revalidatePath(`/blog/${postSlug}`);
    revalidatePath("/dashboard/blogs");
    revalidatePath(`/dashboard/blogs/${input.id}/edit`);
    revalidatePath("/feed.xml");
    revalidatePath("/sitemap.xml");

    return {
      success: true,
    };
  },
});
