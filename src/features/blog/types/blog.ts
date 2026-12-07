import type {
  BlogCategory,
  BlogPost,
  BlogTag,
  NewBlogCategory,
  NewBlogPost,
  NewBlogTag,
} from "@/features/db/schemas/blog";

export type {
  BlogCategory,
  BlogPost,
  BlogTag,
  NewBlogCategory,
  NewBlogPost,
  NewBlogTag,
};

export type BlogPostStatus = "draft" | "published" | "scheduled";

export interface BlogAuthorSummary {
  id: string;
  name: string;
  username: string | null;
  image: string | null;
}

export interface BlogCategorySummary {
  id: string;
  name: string;
  slug: string;
  color: string | null;
  icon: string | null;
}

export interface BlogTagSummary {
  id: string;
  name: string;
  slug: string;
}

export interface BlogPostListItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  status: BlogPostStatus;
  views: number;
  featured: boolean;
  readingTimeMinutes: number;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  author: BlogAuthorSummary;
  category: BlogCategorySummary | null;
  tags: BlogTagSummary[];
}

export interface BlogPostDetail extends BlogPostListItem {
  content: string;
  metaTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  ogImage: string | null;
}

export interface BlogCategoryWithCount extends BlogCategory {
  postCount: number;
}

export interface TableOfContentsItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface PublicBlogQueryFilters {
  categorySlug?: string;
  tagSlug?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort?: "latest" | "popular" | "oldest";
}

export interface DashboardBlogQueryFilters {
  status?: BlogPostStatus | "all";
  search?: string;
  categoryId?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedBlogResult<T> {
  items: T[];
  total: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
}
