import { and, desc, eq, ilike, or, sql } from "drizzle-orm";

import { db } from "@/features/db";
import { blogCategory, blogPost } from "@/features/db/schemas/blog";

import { BLOG_CONSTANTS } from "../config/blog";
import type {
  BlogCategoryWithCount,
  BlogPostDetail,
  BlogPostListItem,
  DashboardBlogQueryFilters,
  PaginatedBlogResult,
  PublicBlogQueryFilters,
} from "../types/blog";

import { seedBlogCategories } from "./seed-categories";

interface DbPostQueryResult {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  status: "draft" | "published" | "scheduled";
  views: number;
  featured: boolean;
  readingTimeMinutes: number;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  author: {
    id: string;
    name: string;
    username: string | null;
    image: string | null;
  };
  category: {
    id: string;
    name: string;
    slug: string;
    color: string | null;
    icon: string | null;
  } | null;
  postTags: {
    tag: {
      id: string;
      name: string;
      slug: string;
    };
  }[];
}

function mapDbPostToListItem(row: DbPostQueryResult): BlogPostListItem {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    coverImage: row.coverImage,
    status: row.status,
    views: row.views,
    featured: row.featured,
    readingTimeMinutes: row.readingTimeMinutes,
    publishedAt: row.publishedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    author: row.author,
    category: row.category,
    tags: row.postTags.map((pt) => pt.tag),
  };
}

/**
 * Fetches published posts for public view with pagination, search, and category filtering.
 */
export async function getPublicBlogPosts(
  filters: PublicBlogQueryFilters = {},
): Promise<PaginatedBlogResult<BlogPostListItem>> {
  const page = Math.max(1, filters.page ?? 1);
  const limit = filters.limit ?? BLOG_CONSTANTS.DEFAULT_POSTS_PER_PAGE;
  const offset = (page - 1) * limit;

  const conditions = [eq(blogPost.status, "published")];

  const search = filters.search?.trim();
  if (search) {
    const searchPattern = `%${search}%`;
    const searchCondition = or(
      ilike(blogPost.title, searchPattern),
      ilike(blogPost.excerpt, searchPattern),
    );
    if (searchCondition) {
      conditions.push(searchCondition);
    }
  }

  if (filters.categorySlug) {
    const matchedCategory = await db
      .select({ id: blogCategory.id })
      .from(blogCategory)
      .where(eq(blogCategory.slug, filters.categorySlug))
      .limit(1);

    const categoryItem = matchedCategory.at(0);
    if (categoryItem) {
      conditions.push(eq(blogPost.categoryId, categoryItem.id));
    }
  }

  const whereClause = and(...conditions);

  const countRows = await db
    .select({ count: sql<number>`count(*)` })
    .from(blogPost)
    .where(whereClause);

  const total = Number(countRows[0]?.count ?? 0);
  const totalPages = Math.ceil(total / limit);

  const orderBy =
    filters.sort === "popular"
      ? [desc(blogPost.views), desc(blogPost.publishedAt)]
      : [desc(blogPost.publishedAt), desc(blogPost.createdAt)];

  const rows = await db.query.blogPost.findMany({
    where: whereClause,
    with: {
      author: {
        columns: { id: true, name: true, username: true, image: true },
      },
      category: {
        columns: { id: true, name: true, slug: true, color: true, icon: true },
      },
      postTags: {
        with: {
          tag: {
            columns: { id: true, name: true, slug: true },
          },
        },
      },
    },
    orderBy,
    limit,
    offset,
  });

  return {
    items: rows.map(mapDbPostToListItem),
    total,
    page,
    totalPages,
    hasMore: page < totalPages,
  };
}

/**
 * Fetches a single public blog post by unique slug.
 */
export async function getPublicBlogPostBySlug(
  slug: string,
): Promise<BlogPostDetail | null> {
  const row = await db.query.blogPost.findFirst({
    where: and(eq(blogPost.slug, slug), eq(blogPost.status, "published")),
    with: {
      author: {
        columns: { id: true, name: true, username: true, image: true },
      },
      category: {
        columns: { id: true, name: true, slug: true, color: true, icon: true },
      },
      postTags: {
        with: {
          tag: {
            columns: { id: true, name: true, slug: true },
          },
        },
      },
    },
  });

  if (!row) {
    return null;
  }

  return {
    ...mapDbPostToListItem(row),
    content: row.content,
    metaTitle: row.metaTitle,
    metaDescription: row.metaDescription,
    canonicalUrl: row.canonicalUrl,
    ogImage: row.ogImage,
  };
}

/**
 * Fetches related published blog posts based on category and exclusion of current post.
 */
export async function getRelatedBlogPosts(
  postId: string,
  categoryId: string | null,
  limit = 3,
): Promise<BlogPostListItem[]> {
  const conditions = [
    eq(blogPost.status, "published"),
    sql`${blogPost.id} != ${postId}`,
  ];

  if (categoryId) {
    conditions.push(eq(blogPost.categoryId, categoryId));
  }

  const rows = await db.query.blogPost.findMany({
    where: and(...conditions),
    with: {
      author: {
        columns: { id: true, name: true, username: true, image: true },
      },
      category: {
        columns: { id: true, name: true, slug: true, color: true, icon: true },
      },
      postTags: {
        with: {
          tag: {
            columns: { id: true, name: true, slug: true },
          },
        },
      },
    },
    orderBy: [desc(blogPost.publishedAt)],
    limit,
  });

  return rows.map(mapDbPostToListItem);
}

/**
 * Fetches dashboard blog posts for management table with filters.
 */
export async function getDashboardBlogPosts(
  authorId: string,
  filters: DashboardBlogQueryFilters = {},
): Promise<PaginatedBlogResult<BlogPostListItem>> {
  const page = Math.max(1, filters.page ?? 1);
  const limit = filters.limit ?? BLOG_CONSTANTS.DASHBOARD_POSTS_PER_PAGE;
  const offset = (page - 1) * limit;

  const conditions = [eq(blogPost.authorId, authorId)];

  if (filters.status && filters.status !== "all") {
    conditions.push(eq(blogPost.status, filters.status));
  }

  const search = filters.search?.trim();
  if (search) {
    const pattern = `%${search}%`;
    const searchFilter = or(
      ilike(blogPost.title, pattern),
      ilike(blogPost.slug, pattern),
    );
    if (searchFilter) {
      conditions.push(searchFilter);
    }
  }

  if (filters.categoryId) {
    conditions.push(eq(blogPost.categoryId, filters.categoryId));
  }

  const whereClause = and(...conditions);

  const countRows = await db
    .select({ count: sql<number>`count(*)` })
    .from(blogPost)
    .where(whereClause);

  const total = Number(countRows[0]?.count ?? 0);
  const totalPages = Math.ceil(total / limit);

  const rows = await db.query.blogPost.findMany({
    where: whereClause,
    with: {
      author: {
        columns: { id: true, name: true, username: true, image: true },
      },
      category: {
        columns: { id: true, name: true, slug: true, color: true, icon: true },
      },
      postTags: {
        with: {
          tag: {
            columns: { id: true, name: true, slug: true },
          },
        },
      },
    },
    orderBy: [desc(blogPost.updatedAt)],
    limit,
    offset,
  });

  return {
    items: rows.map(mapDbPostToListItem),
    total,
    page,
    totalPages,
    hasMore: page < totalPages,
  };
}

/**
 * Fetches full post data for editing in the studio.
 */
export async function getBlogPostForEdit(
  id: string,
  authorId: string,
): Promise<(BlogPostDetail & { rawTags: string[] }) | null> {
  const row = await db.query.blogPost.findFirst({
    where: and(eq(blogPost.id, id), eq(blogPost.authorId, authorId)),
    with: {
      author: {
        columns: { id: true, name: true, username: true, image: true },
      },
      category: {
        columns: { id: true, name: true, slug: true, color: true, icon: true },
      },
      postTags: {
        with: {
          tag: {
            columns: { id: true, name: true, slug: true },
          },
        },
      },
    },
  });

  if (!row) {
    return null;
  }

  return {
    ...mapDbPostToListItem(row),
    content: row.content,
    metaTitle: row.metaTitle,
    metaDescription: row.metaDescription,
    canonicalUrl: row.canonicalUrl,
    ogImage: row.ogImage,
    rawTags: row.postTags.map((pt) => pt.tag.name),
  };
}

/**
 * Fetches all blog categories along with live published post counts.
 */
export async function getCategoriesWithCount(): Promise<BlogCategoryWithCount[]> {
  let categories = await db.select().from(blogCategory);

  if (categories.length === 0) {
    await seedBlogCategories();
    categories = await db.select().from(blogCategory);
  }

  const counts = await db
    .select({
      categoryId: blogPost.categoryId,
      count: sql<number>`count(*)`,
    })
    .from(blogPost)
    .where(eq(blogPost.status, "published"))
    .groupBy(blogPost.categoryId);

  const countMap = new Map<string, number>();
  for (const c of counts) {
    if (c.categoryId) {
      countMap.set(c.categoryId, Number(c.count));
    }
  }

  return categories.map((cat) => ({
    ...cat,
    postCount: countMap.get(cat.id) ?? 0,
  }));
}

/**
 * Increments public view counter atomically.
 */
export async function incrementPostViews(slug: string): Promise<void> {
  await db
    .update(blogPost)
    .set({ views: sql`${blogPost.views} + 1` })
    .where(eq(blogPost.slug, slug));
}
