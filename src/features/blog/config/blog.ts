import { z } from "zod";

export const blogPostStatusEnum = z.enum(["draft", "published", "scheduled"]);

export const createBlogPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(160, "Title must be at most 160 characters"),
  slug: z
    .string()
    .trim()
    .min(3, "Slug must be at least 3 characters")
    .max(160, "Slug must be at most 160 characters")
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must contain only lowercase letters, numbers, and hyphens",
    )
    .refine((val) => !val.startsWith("-") && !val.endsWith("-"), {
      message: "Slug cannot start or end with a hyphen",
    })
    .optional()
    .or(z.literal("")),
  excerpt: z
    .string()
    .trim()
    .max(300, "Excerpt must be at most 300 characters")
    .optional()
    .or(z.literal("")),
  content: z.string().default(""),
  coverImage: z.string().trim().optional().or(z.literal("")),
  categoryId: z.string().trim().optional().or(z.literal("")),
  tags: z.array(z.string().trim()).default([]),
  status: blogPostStatusEnum.default("draft"),
  publishedAt: z.iso.datetime().optional().nullable(),
  featured: z.boolean().default(false),
  metaTitle: z
    .string()
    .trim()
    .max(70, "Meta title should be under 70 characters")
    .optional()
    .or(z.literal("")),
  metaDescription: z
    .string()
    .trim()
    .max(160, "Meta description should be under 160 characters")
    .optional()
    .or(z.literal("")),
  canonicalUrl: z.url().optional().or(z.literal("")),
  ogImage: z.string().trim().optional().or(z.literal("")),
  notifyPush: z.boolean().default(false),
  notifyEmail: z.boolean().default(false),
});

export const updateBlogPostSchema = createBlogPostSchema.extend({
  id: z.string().min(1, "Post ID is required"),
});

export const deleteBlogPostSchema = z.object({
  id: z.string().min(1, "Post ID is required"),
});

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be at most 50 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .max(60, "Slug must be at most 60 characters")
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must contain only lowercase letters, numbers, and hyphens",
    )
    .refine((val) => !val.startsWith("-") && !val.endsWith("-"), {
      message: "Slug cannot start or end with a hyphen",
    })
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .trim()
    .max(250, "Description must be under 250 characters")
    .optional()
    .or(z.literal("")),
  icon: z.string().trim().optional().or(z.literal("")),
  color: z.string().trim().optional().or(z.literal("")),
});

export const defaultBlogCategories = [
  {
    name: "Engineering",
    slug: "engineering",
    description: "Deep technical walkthroughs, architecture decisions, and codebase patterns.",
    icon: "code",
    color: "#3b82f6",
  },
  {
    name: "Design & UX",
    slug: "design",
    description: "Design systems, accessible interfaces, micro-interactions, and aesthetics.",
    icon: "palette",
    color: "#ec4899",
  },
  {
    name: "Product & Growth",
    slug: "product",
    description: "Product strategies, metrics, roadmaps, and feature retrospectives.",
    icon: "rocket",
    color: "#10b981",
  },
  {
    name: "Tutorials & Guides",
    slug: "tutorials",
    description: "Hands-on tutorials, tips, and blueprints for building production software.",
    icon: "book-open",
    color: "#8b5cf6",
  },
];

export const BLOG_CONSTANTS = {
  DEFAULT_POSTS_PER_PAGE: 9,
  DASHBOARD_POSTS_PER_PAGE: 10,
  WORDS_PER_MINUTE: 200,
  EXCERPT_MAX_LENGTH: 200,
} as const;

export type CreateBlogPostInput = z.infer<typeof createBlogPostSchema>;
export type UpdateBlogPostInput = z.infer<typeof updateBlogPostSchema>;
export type DeleteBlogPostInput = z.infer<typeof deleteBlogPostSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
