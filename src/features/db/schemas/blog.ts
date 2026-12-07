import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

export const blogCategory = pgTable("blog_category", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  icon: text("icon"),
  color: text("color"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const blogTag = pgTable("blog_tag", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const blogPost = pgTable("blog_post", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  excerpt: text("excerpt"),
  content: text("content").notNull().default(""),
  coverImage: text("cover_image"),
  authorId: text("author_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  categoryId: text("category_id").references(() => blogCategory.id, {
    onDelete: "set null",
  }),
  status: text("status", { enum: ["draft", "published", "scheduled"] })
    .notNull()
    .default("draft"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  readingTimeMinutes: integer("reading_time_minutes").default(1).notNull(),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  canonicalUrl: text("canonical_url"),
  ogImage: text("og_image"),
  views: integer("views").default(0).notNull(),
  featured: boolean("featured").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const blogPostTag = pgTable(
  "blog_post_tag",
  {
    postId: text("post_id")
      .notNull()
      .references(() => blogPost.id, { onDelete: "cascade" }),
    tagId: text("tag_id")
      .notNull()
      .references(() => blogTag.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.postId, table.tagId] })],
);

export const blogCategoryRelations = relations(blogCategory, ({ many }) => ({
  posts: many(blogPost),
}));

export const blogTagRelations = relations(blogTag, ({ many }) => ({
  postTags: many(blogPostTag),
}));

export const blogPostRelations = relations(blogPost, ({ one, many }) => ({
  author: one(user, {
    fields: [blogPost.authorId],
    references: [user.id],
  }),
  category: one(blogCategory, {
    fields: [blogPost.categoryId],
    references: [blogCategory.id],
  }),
  postTags: many(blogPostTag),
}));

export const blogPostTagRelations = relations(blogPostTag, ({ one }) => ({
  post: one(blogPost, {
    fields: [blogPostTag.postId],
    references: [blogPost.id],
  }),
  tag: one(blogTag, {
    fields: [blogPostTag.tagId],
    references: [blogTag.id],
  }),
}));

export type BlogCategory = typeof blogCategory.$inferSelect;
export type NewBlogCategory = typeof blogCategory.$inferInsert;
export type BlogTag = typeof blogTag.$inferSelect;
export type NewBlogTag = typeof blogTag.$inferInsert;
export type BlogPost = typeof blogPost.$inferSelect;
export type NewBlogPost = typeof blogPost.$inferInsert;
export type BlogPostTag = typeof blogPostTag.$inferSelect;
export type NewBlogPostTag = typeof blogPostTag.$inferInsert;
