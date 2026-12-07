import { ArrowLeftIcon, ClockIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import React, { type JSX } from "react";

import { BlogAuthorCard } from "@/features/blog/components/public/blog-author-card";
import { BlogCard } from "@/features/blog/components/public/blog-card";
import { BlogJsonLd } from "@/features/blog/components/public/blog-json-ld";
import { BlogShareButtons } from "@/features/blog/components/public/blog-share-buttons";
import { BlogTableOfContents } from "@/features/blog/components/public/blog-toc";
import {
  getPublicBlogPostBySlug,
  getRelatedBlogPosts,
  incrementPostViews,
} from "@/features/blog/services/post-queries";
import type { BlogPostDetail, BlogPostListItem } from "@/features/blog/types/blog";
import {
  extractTableOfContents,
  injectHeadingIds,
} from "@/features/blog/utils/toc";

export const instant = false;

interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublicBlogPostBySlug(slug);

  if (!post) {
    return {
      title: "Article Not Found",
    };
  }

  const title = post.metaTitle ?? post.title;
  const description = post.metaDescription ?? post.excerpt ?? undefined;
  const image = post.ogImage ?? post.coverImage ?? undefined;

  return {
    title: `${title} • Launchpad Blog`,
    description,
    alternates: {
      canonical: post.canonicalUrl ?? undefined,
    },
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
      authors: [post.author.name],
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

function ArticleHeroBanner({ post }: { post: BlogPostDetail }): JSX.Element {
  return (
    <header className="flex flex-col gap-5 border-b border-border/60 pb-8">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-3.5" />
        <span>Back to All Articles</span>
      </Link>

      {post.category ? (
        <span
          className="self-start rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider font-mono"
          style={{
            borderColor: `${post.category.color ?? "#3b82f6"}40`,
            backgroundColor: `${post.category.color ?? "#3b82f6"}15`,
            color: post.category.color ?? "var(--foreground)",
          }}
        >
          {post.category.name}
        </span>
      ) : null}

      <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl leading-tight">
        {post.title}
      </h1>

      {post.excerpt ? (
        <p className="text-base text-muted-foreground leading-relaxed md:text-lg">
          {post.excerpt}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex items-center gap-3">
          {post.author.image ? (
            <div className="relative size-10 overflow-hidden rounded-full border border-border">
              <Image
                src={post.author.image}
                alt={post.author.name}
                fill
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex size-10 items-center justify-center rounded-full bg-foreground text-xs font-bold text-background shadow-xs">
              {post.author.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-foreground">
              {post.author.name}
            </span>
            <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
              <span>
                {post.publishedAt
                  ? post.publishedAt.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "Recent"}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <ClockIcon className="size-3" />
                <span>{post.readingTimeMinutes} min read</span>
              </span>
            </div>
          </div>
        </div>

        <BlogShareButtons title={post.title} slug={post.slug} />
      </div>

      {post.coverImage ? (
        <div className="relative mt-4 h-64 w-full overflow-hidden rounded-2xl border border-border/60 bg-muted/20 md:h-[420px]">
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover"
            priority
          />
        </div>
      ) : null}
    </header>
  );
}

function ArticleRelatedSection({
  posts,
}: {
  posts: BlogPostListItem[];
}): JSX.Element | null {
  if (posts.length === 0) return null;

  return (
    <section className="mt-16 flex flex-col gap-6 border-t border-border/60 pt-10">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
          Recommended Reading
        </span>
        <h3 className="text-xl font-bold tracking-tight text-foreground md:text-2xl">
          Related Articles & Walkthroughs
        </h3>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <BlogCard key={p.id} post={p} />
        ))}
      </div>
    </section>
  );
}

export default async function BlogPostPage({
  params,
}: BlogPostPageProps): Promise<JSX.Element> {
  const { slug } = await params;
  const post = await getPublicBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  void incrementPostViews(slug);

  const [relatedPosts] = await Promise.all([
    getRelatedBlogPosts(post.id, post.category?.id ?? null, 3),
  ]);

  const htmlWithIds = injectHeadingIds(post.content);
  const tocItems = extractTableOfContents(htmlWithIds);

  return (
    <article className="min-h-screen bg-background py-8 px-4 md:px-8">
      <BlogJsonLd post={post} />

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-10">
        <ArticleHeroBanner post={post} />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 flex flex-col gap-8">
            <div
              className="prose dark:prose-invert max-w-none text-foreground text-sm leading-relaxed [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-8 [&_h2]:mb-4 [&_h2]:scroll-mt-24 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mt-6 [&_h3]:mb-3 [&_h3]:scroll-mt-24 [&_p]:mb-4 [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-4 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-4 [&_li]:mb-1.5 [&_blockquote]:border-l-2 [&_blockquote]:border-foreground/50 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:my-5 [&_pre]:bg-muted/70 [&_pre]:p-4 [&_pre]:rounded-md [&_pre]:overflow-x-auto [&_pre]:my-5 [&_pre]:font-mono [&_pre]:text-xs [&_code]:bg-muted/50 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-xs [&_code]:font-mono [&_code]:text-xs [&_img]:rounded-md [&_img]:my-6 [&_img]:border [&_img]:border-border/70 [&_hr]:my-8 [&_hr]:border-border/60"
              // eslint-disable-next-line react/no-danger -- Content is sanitized HTML generated by CMS
              dangerouslySetInnerHTML={{ __html: htmlWithIds }}
            />

            <BlogAuthorCard author={post.author} />
          </div>

          <aside className="hidden lg:col-span-4 lg:block sticky top-24">
            <BlogTableOfContents items={tocItems} />
          </aside>
        </div>

        <ArticleRelatedSection posts={relatedPosts} />
      </div>
    </article>
  );
}
