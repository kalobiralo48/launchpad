import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import React, { type JSX } from "react";

import { getSession } from "@/features/auth/services/session";
import { BlogEditorForm } from "@/features/blog/components/editor/blog-editor-form";
import {
  getBlogPostForEdit,
  getCategoriesWithCount,
} from "@/features/blog/services/post-queries";

export const metadata: Metadata = {
  title: "Edit Article • Blog Studio",
  description: "Edit article content, media, taxonomy, and SEO settings.",
};

export const instant = false;

interface EditBlogPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function EditBlogPage({
  params,
}: EditBlogPageProps): Promise<JSX.Element> {
  const session = await getSession();
  if (!session?.user) {
    redirect("/");
  }

  const { id } = await params;
  const post = await getBlogPostForEdit(id, session.user.id);

  if (!post) {
    notFound();
  }

  const categories = await getCategoriesWithCount();

  return (
    <div className="flex min-h-screen flex-col bg-background p-4 md:p-8">
      <div className="mx-auto w-full max-w-4xl">
        <BlogEditorForm
          key={`${post.id}-${post.updatedAt.toISOString()}`}
          mode="edit"
          initialPost={post}
          categories={categories}
        />
      </div>
    </div>
  );
}
