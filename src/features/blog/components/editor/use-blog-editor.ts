"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  createBlogPostAction,
  deleteBlogPostAction,
  updateBlogPostAction,
} from "../../services/post-actions";
import type {
  BlogAuthorSummary,
  BlogCategorySummary,
  BlogPostDetail,
  BlogPostListItem,
} from "../../types/blog";
import {
  recordOptimisticBlogDelete,
  recordOptimisticBlogUpsert,
} from "../../utils/optimistic-blog-store";
import { calculateReadingTime } from "../../utils/reading-time";
import { slugify } from "../../utils/slugify";

export interface PublishOptions {
  notifyPush?: boolean;
  notifyEmail?: boolean;
}

interface BlogPayload {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  categoryId: string;
  tags: string[];
  status: "draft" | "published" | "scheduled";
  featured: boolean;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  notifyPush: boolean;
  notifyEmail: boolean;
}

function buildBlogPayload(
  form: BlogFormState,
  targetStatus?: "draft" | "published",
  publishOptions?: PublishOptions,
): BlogPayload {
  return {
    title: form.title.trim(),
    slug: form.slug.trim(),
    excerpt: form.excerpt.trim(),
    content: form.content,
    coverImage: form.coverImage ?? "",
    categoryId: form.categoryId,
    tags: form.tags,
    status: targetStatus ?? form.status,
    featured: form.featured,
    metaTitle: form.metaTitle.trim(),
    metaDescription: form.metaDescription.trim(),
    canonicalUrl: form.canonicalUrl.trim(),
    notifyPush: publishOptions?.notifyPush ?? false,
    notifyEmail: publishOptions?.notifyEmail ?? false,
  };
}

interface UseBlogEditorOptions {
  initialPost?: BlogPostDetail & { rawTags?: string[] };
  mode: "create" | "edit";
  author?: BlogAuthorSummary;
  categories?: BlogCategorySummary[];
}

export interface UseBlogEditorReturn {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  categoryId: string;
  tags: string[];
  tagInput: string;
  status: "draft" | "published" | "scheduled";
  featured: boolean;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  readingTime: number;
  editorSessionKey: number;
  isSubmitting: boolean;
  isDeleting: boolean;
  errorMessage: string | null;
  setTitle: (val: string) => void;
  setSlug: (val: string) => void;
  setExcerpt: (val: string) => void;
  setContent: (val: string) => void;
  setCoverImage: (val: string | null) => void;
  setCategoryId: (val: string) => void;
  setTagInput: (val: string) => void;
  setStatus: (val: "draft" | "published" | "scheduled") => void;
  setFeatured: (val: boolean) => void;
  setMetaTitle: (val: string) => void;
  setMetaDescription: (val: string) => void;
  setCanonicalUrl: (val: string) => void;
  handleAddTag: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  handleRemoveTag: (tag: string) => void;
  validateTitle: () => boolean;
  handleSubmit: (
    targetStatus?: "draft" | "published",
    publishOptions?: PublishOptions,
  ) => Promise<boolean>;
  handleDelete: () => Promise<void>;
}

interface BlogFormState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  categoryId: string;
  tags: string[];
  status: "draft" | "published" | "scheduled";
  featured: boolean;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
}

function getInitialFormState(
  initialPost?: BlogPostDetail & { rawTags?: string[] },
): BlogFormState {
  if (!initialPost) {
    return {
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      coverImage: null,
      categoryId: "",
      tags: [],
      status: "draft",
      featured: false,
      metaTitle: "",
      metaDescription: "",
      canonicalUrl: "",
    };
  }

  const rawTags = initialPost.rawTags;
  const postTags = rawTags ?? initialPost.tags.map((t) => t.name);

  return {
    title: initialPost.title,
    slug: initialPost.slug,
    excerpt: initialPost.excerpt ?? "",
    content: initialPost.content,
    coverImage: initialPost.coverImage,
    categoryId: initialPost.category ? initialPost.category.id : "",
    tags: postTags,
    status: initialPost.status,
    featured: initialPost.featured,
    metaTitle: initialPost.metaTitle ?? "",
    metaDescription: initialPost.metaDescription ?? "",
    canonicalUrl: initialPost.canonicalUrl ?? "",
  };
}

function buildOptimisticListItem({
  id,
  slug,
  updatedAt,
  createdAt,
  publishedAt,
  readingTimeMinutes,
  form,
  author,
  categories,
  initialPost,
}: {
  id: string;
  slug: string;
  updatedAt: string;
  createdAt: string;
  publishedAt: string | null;
  readingTimeMinutes: number;
  form: BlogFormState;
  author?: BlogAuthorSummary;
  categories?: BlogCategorySummary[];
  initialPost?: BlogPostDetail;
}): BlogPostListItem {
  const matchedCategory = categories?.find((c) => c.id === form.categoryId) ?? null;
  return {
    id,
    title: form.title.trim(),
    slug,
    excerpt: form.excerpt.trim() || null,
    coverImage: form.coverImage,
    status: form.status,
    views: initialPost?.views ?? 0,
    featured: form.featured,
    readingTimeMinutes,
    publishedAt: publishedAt ? new Date(publishedAt) : null,
    createdAt: new Date(createdAt),
    updatedAt: new Date(updatedAt),
    author: author ?? { id: "author", name: "Author", username: null, image: null },
    category: matchedCategory,
    tags: form.tags.map((tagName) => ({ id: tagName, name: tagName, slug: slugify(tagName) })),
  };
}

function getNextSlug(mode: "create" | "edit", prev: BlogFormState, val: string): string {
  const auto = mode === "create" && (!prev.slug || prev.slug === slugify(prev.title));
  return auto ? slugify(val) : prev.slug;
}

export function useBlogEditor({
  initialPost,
  mode,
  author,
  categories,
}: UseBlogEditorOptions): UseBlogEditorReturn {
  const router = useRouter();
  const [form, setForm] = useState<BlogFormState>(() => getInitialFormState(initialPost));
  const [tagInput, setTagInput] = useState("");
  const [editorSessionKey, setEditorSessionKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const readingTime = calculateReadingTime(form.content);

  const handleTitleChange = (val: string) => {
    setForm((prev) => ({ ...prev, title: val, slug: getNextSlug(mode, prev, val) }));
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter" && e.key !== ",") return;
    e.preventDefault();
    const clean = tagInput.trim().replace(/^,+|,+$/g, "");
    if (clean && !form.tags.includes(clean)) {
      setForm((prev) => ({ ...prev, tags: [...prev.tags, clean] }));
      setTagInput("");
    }
  };

  const validateTitle = (): boolean => {
    if (!form.title.trim()) {
      setErrorMessage("Please enter an article title");
      return false;
    }
    setErrorMessage(null);
    return true;
  };

  const handleSubmit = async (targetStatus?: "draft" | "published", publishOptions?: PublishOptions): Promise<boolean> => {
    if (!validateTitle()) return false;
    setIsSubmitting(true);
    setErrorMessage(null);
    const payload = buildBlogPayload(form, targetStatus, publishOptions);
    const res = mode === "create"
      ? await createBlogPostAction(payload)
      : await updateBlogPostAction({ ...payload, id: initialPost?.id ?? "" });
    setIsSubmitting(false);

    if (!res.success) {
      setErrorMessage(res.error);
      return false;
    }

    const createdAt =
      "createdAt" in res.data && typeof res.data.createdAt === "string"
        ? res.data.createdAt
        : (initialPost?.createdAt.toISOString() ?? res.data.updatedAt);
    recordOptimisticBlogUpsert(buildOptimisticListItem({ ...res.data, createdAt, form: { ...form, status: payload.status }, author, categories, initialPost }));
    if (mode === "create") {
      setForm(getInitialFormState(undefined));
      setTagInput("");
      setEditorSessionKey((k) => k + 1);
    }
    router.push("/dashboard/blogs");
    router.refresh();
    return true;
  };

  const handleDelete = async () => {
    if (!initialPost || !window.confirm("Are you sure you want to delete this blog post?")) return;
    setIsDeleting(true);
    const res = await deleteBlogPostAction({ id: initialPost.id });
    setIsDeleting(false);
    if (!res.success) {
      setErrorMessage(res.error);
      return;
    }
    recordOptimisticBlogDelete(initialPost.id);
    router.push("/dashboard/blogs");
    router.refresh();
  };

  return {
    title: form.title,
    slug: form.slug,
    excerpt: form.excerpt,
    content: form.content,
    coverImage: form.coverImage,
    categoryId: form.categoryId,
    tags: form.tags,
    tagInput,
    status: form.status,
    featured: form.featured,
    metaTitle: form.metaTitle,
    metaDescription: form.metaDescription,
    canonicalUrl: form.canonicalUrl,
    readingTime,
    editorSessionKey,
    isSubmitting,
    isDeleting,
    errorMessage,
    setTitle: handleTitleChange,
    setSlug: (slug) => { setForm((p) => ({ ...p, slug })); },
    setExcerpt: (excerpt) => { setForm((p) => ({ ...p, excerpt })); },
    setContent: (content) => { setForm((p) => ({ ...p, content })); },
    setCoverImage: (coverImage) => { setForm((p) => ({ ...p, coverImage })); },
    setCategoryId: (categoryId) => { setForm((p) => ({ ...p, categoryId })); },
    setTagInput,
    setStatus: (status) => { setForm((p) => ({ ...p, status })); },
    setFeatured: (featured) => { setForm((p) => ({ ...p, featured })); },
    setMetaTitle: (metaTitle) => { setForm((p) => ({ ...p, metaTitle })); },
    setMetaDescription: (metaDescription) => { setForm((p) => ({ ...p, metaDescription })); },
    setCanonicalUrl: (canonicalUrl) => { setForm((p) => ({ ...p, canonicalUrl })); },
    handleAddTag,
    handleRemoveTag: (t: string) => {
      setForm((p) => ({ ...p, tags: p.tags.filter((item) => item !== t) }));
    },
    validateTitle,
    handleSubmit,
    handleDelete,
  };
}
