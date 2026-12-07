import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/features/db";
import { blogPost } from "@/features/db/schemas/blog";

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(): Promise<NextResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const posts = await db.query.blogPost.findMany({
    where: eq(blogPost.status, "published"),
    orderBy: [desc(blogPost.publishedAt), desc(blogPost.createdAt)],
    limit: 50,
    with: {
      author: {
        columns: { name: true },
      },
      category: {
        columns: { name: true },
      },
    },
  });

  const rssItems = posts
    .map((post) => {
      const pubDate = post.publishedAt
        ? new Date(post.publishedAt).toUTCString()
        : new Date(post.createdAt).toUTCString();
      const categoryTag = post.category ? `<category>${escapeXml(post.category.name)}</category>` : "";

      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${baseUrl}/blog/${post.slug}</link>
      <guid isPermaLink="true">${baseUrl}/blog/${post.slug}</guid>
      <description>${escapeXml(post.excerpt ?? "")}</description>
      <pubDate>${pubDate}</pubDate>
      <author>${escapeXml(post.author.name)}</author>
      ${categoryTag}
    </item>`;
    })
    .join("");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>StarterKit Engineering &amp; Design Journal</title>
    <link>${baseUrl}/blog</link>
    <description>In-depth architectural breakdowns, engineering guides, and design patterns.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml"/>
    ${rssItems}
  </channel>
</rss>`;

  return new NextResponse(rss, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}
