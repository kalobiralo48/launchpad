import type { Metadata } from "next";
import { redirect } from "next/navigation";
import React, { type JSX } from "react";

import { getSession } from "@/features/auth/services/session";
import { BlogEditorForm } from "@/features/blog/components/editor/blog-editor-form";
import { getCategoriesWithCount } from "@/features/blog/services/post-queries";

export const metadata: Metadata = {
  title: "New Article • Blog Studio",
  description: "Create a new article using the Notion-like block editor.",
};

export const instant = false;

export default async function NewBlogPage(): Promise<JSX.Element> {
  const session = await getSession();
  if (!session?.user) {
    redirect("/");
  }

  const categories = await getCategoriesWithCount();

  return (
    <div className="flex min-h-screen flex-col bg-background p-4 md:p-8">
      <div className="mx-auto w-full max-w-4xl">
        <BlogEditorForm mode="create" categories={categories} />
      </div>
    </div>
  );
}
