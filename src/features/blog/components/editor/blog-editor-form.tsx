"use client";

import { AlertCircleIcon } from "lucide-react";
import React, { useMemo, useState } from "react";

import { authClient } from "@/features/auth/client";

import type { BlogAuthorSummary, BlogCategorySummary, BlogPostDetail } from "../../types/blog";

import { CategoryModal } from "./category-modal";
import { NotionBannerCover } from "./notion-banner-cover";
import { NotionEditorHeader } from "./notion-editor-header";
import { NotionFullscreenPreview } from "./notion-fullscreen-preview";
import { NotionPropertiesTable } from "./notion-properties-table";
import { NotionSeoInspector } from "./notion-seo-inspector";
import { PublishNotifyDialog, type PublishNotifyOptions } from "./publish-notify-dialog";
import { TiptapEditor } from "./tiptap-editor";
import { useBlogEditor } from "./use-blog-editor";

interface BlogEditorFormProps {
  initialPost?: BlogPostDetail & { rawTags?: string[] };
  categories: BlogCategorySummary[];
  mode: "create" | "edit";
}

function resolvePreviewAuthor(
  author?: BlogAuthorSummary,
  sessionUser?: { id: string; name?: string | null; email?: string | null; image?: string | null },
): BlogAuthorSummary {
  if (author) return author;
  const username = sessionUser?.email ? sessionUser.email.split("@")[0] : "author";
  return {
    id: sessionUser?.id ?? "author-1",
    name: sessionUser?.name && sessionUser.name.trim().length > 0 ? sessionUser.name : "Author",
    image: sessionUser?.image ?? null,
    username: username || "author",
  };
}

function ArticleTitleField({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}): React.JSX.Element {
  return (
    <div className="py-2">
      <input
        type="text"
        aria-label="Article title"
        placeholder="Untitled Article..."
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
        }}
        className="w-full bg-transparent text-3xl font-bold tracking-tight text-foreground outline-none placeholder:text-muted-foreground/30 sm:text-4xl md:text-5xl leading-tight"
      />
    </div>
  );
}

interface BlogEditorModalsProps {
  editor: ReturnType<typeof useBlogEditor>;
  activeCategory: BlogCategorySummary | null;
  previewAuthor: BlogAuthorSummary;
  isPreviewOpen: boolean;
  isCategoryModalOpen: boolean;
  isPublishModalOpen: boolean;
  wasAlreadyPublished: boolean;
  onClosePreview: () => void;
  onCloseCategoryModal: () => void;
  onClosePublishModal: () => void;
  onCategoryCreated: (cat: BlogCategorySummary) => void;
  onConfirmPublish: (options: PublishNotifyOptions) => Promise<void>;
}

function BlogEditorModals({
  editor,
  activeCategory,
  previewAuthor,
  isPreviewOpen,
  isCategoryModalOpen,
  isPublishModalOpen,
  wasAlreadyPublished,
  onClosePreview,
  onCloseCategoryModal,
  onClosePublishModal,
  onCategoryCreated,
  onConfirmPublish,
}: BlogEditorModalsProps): React.JSX.Element {
  return (
    <>
      <NotionFullscreenPreview
        isOpen={isPreviewOpen}
        onClose={onClosePreview}
        title={editor.title}
        excerpt={editor.excerpt}
        content={editor.content}
        coverImage={editor.coverImage}
        category={activeCategory}
        tags={editor.tags}
        readingTime={editor.readingTime}
        status={editor.status}
        slug={editor.slug}
        author={previewAuthor}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={onCloseCategoryModal}
        onCategoryCreated={onCategoryCreated}
      />

      <PublishNotifyDialog
        isOpen={isPublishModalOpen}
        onClose={onClosePublishModal}
        onConfirm={onConfirmPublish}
        isSubmitting={editor.isSubmitting}
        wasAlreadyPublished={wasAlreadyPublished}
        title={editor.title}
        excerpt={editor.excerpt}
        coverImage={editor.coverImage}
        categoryName={activeCategory?.name ?? null}
        readingTime={editor.readingTime}
      />
    </>
  );
}

function mergeEditorCategories(
  addedCategories: BlogCategorySummary[],
  initialCategories: BlogCategorySummary[],
): BlogCategorySummary[] {
  const merged = new Map<string, BlogCategorySummary>();
  for (const cat of addedCategories) {
    merged.set(cat.id, cat);
  }
  for (const cat of initialCategories) {
    if (!merged.has(cat.id)) {
      merged.set(cat.id, cat);
    }
  }
  return Array.from(merged.values());
}

interface BlogEditorCanvasProps {
  editor: ReturnType<typeof useBlogEditor>;
  categories: BlogCategorySummary[];
  showSeoInspector: boolean;
  onToggleSeoInspector: () => void;
  onOpenCategoryModal: () => void;
}

function BlogEditorCanvas({
  editor,
  categories,
  showSeoInspector,
  onToggleSeoInspector,
  onOpenCategoryModal,
}: BlogEditorCanvasProps): React.JSX.Element {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 md:px-8 md:py-10">
      {editor.errorMessage ? (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
          <AlertCircleIcon className="size-4 shrink-0" />
          <span>{editor.errorMessage}</span>
        </div>
      ) : null}

      <NotionBannerCover
        coverImage={editor.coverImage}
        onChangeCover={editor.setCoverImage}
        showSeoInspector={showSeoInspector}
        onToggleSeoInspector={onToggleSeoInspector}
      />

      <ArticleTitleField value={editor.title} onChange={editor.setTitle} />

      <NotionPropertiesTable
        slug={editor.slug}
        onChangeSlug={editor.setSlug}
        categoryId={editor.categoryId}
        categories={categories}
        onChangeCategory={editor.setCategoryId}
        onOpenCategoryModal={onOpenCategoryModal}
        tags={editor.tags}
        tagInput={editor.tagInput}
        onChangeTagInput={editor.setTagInput}
        onAddTag={editor.handleAddTag}
        onRemoveTag={editor.handleRemoveTag}
        excerpt={editor.excerpt}
        onChangeExcerpt={editor.setExcerpt}
      />

      <NotionSeoInspector
        isOpen={showSeoInspector}
        onToggle={onToggleSeoInspector}
        slug={editor.slug}
        defaultTitle={editor.title}
        defaultExcerpt={editor.excerpt}
        coverImage={editor.coverImage}
        metaTitle={editor.metaTitle}
        metaDescription={editor.metaDescription}
        canonicalUrl={editor.canonicalUrl}
        onChangeMetaTitle={editor.setMetaTitle}
        onChangeMetaDescription={editor.setMetaDescription}
        onChangeCanonicalUrl={editor.setCanonicalUrl}
      />

      <div className="pt-2 pb-16">
        <TiptapEditor
          key={editor.editorSessionKey}
          initialContent={editor.content}
          onChange={editor.setContent}
        />
      </div>
    </main>
  );
}

export function BlogEditorForm({
  initialPost,
  categories: initialCategories,
  mode,
}: BlogEditorFormProps): React.JSX.Element {
  const [addedCategories, setAddedCategories] = useState<BlogCategorySummary[]>([]);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [showSeoInspector, setShowSeoInspector] = useState(false);

  const categories = useMemo(
    () => mergeEditorCategories(addedCategories, initialCategories),
    [addedCategories, initialCategories],
  );

  const { data: session } = authClient.useSession();
  const previewAuthor: BlogAuthorSummary = useMemo(() => {
    return resolvePreviewAuthor(initialPost?.author, session?.user);
  }, [initialPost, session]);

  const editor = useBlogEditor({
    initialPost,
    mode,
    author: previewAuthor,
    categories,
  });
  const wasAlreadyPublished = mode === "edit" && initialPost?.status === "published";

  async function handleConfirmPublish(options: PublishNotifyOptions): Promise<void> {
    const ok = await editor.handleSubmit("published", options);
    if (!ok) {
      setIsPublishModalOpen(false);
    }
  }

  const activeCategory = useMemo(() => {
    return categories.find((c) => c.id === editor.categoryId) ?? null;
  }, [categories, editor.categoryId]);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <NotionEditorHeader
        title={editor.title}
        mode={mode}
        status={editor.status}
        featured={editor.featured}
        readingTime={editor.readingTime}
        isSubmitting={editor.isSubmitting}
        isDeleting={editor.isDeleting}
        onChangeStatus={editor.setStatus}
        onToggleFeatured={() => { editor.setFeatured(!editor.featured); }}
        onOpenPreview={() => { setIsPreviewOpen(true); }}
        onSaveDraft={() => { void editor.handleSubmit("draft"); }}
        onPublish={() => {
          if (editor.validateTitle()) {
            setIsPublishModalOpen(true);
          }
        }}
        onDelete={mode === "edit" ? () => { void editor.handleDelete(); } : undefined}
      />

      <BlogEditorCanvas
        editor={editor}
        categories={categories}
        showSeoInspector={showSeoInspector}
        onToggleSeoInspector={() => { setShowSeoInspector((prev) => !prev); }}
        onOpenCategoryModal={() => { setIsCategoryModalOpen(true); }}
      />

      <BlogEditorModals
        editor={editor}
        activeCategory={activeCategory}
        previewAuthor={previewAuthor}
        isPreviewOpen={isPreviewOpen}
        isCategoryModalOpen={isCategoryModalOpen}
        isPublishModalOpen={isPublishModalOpen}
        wasAlreadyPublished={wasAlreadyPublished}
        onClosePreview={() => { setIsPreviewOpen(false); }}
        onCloseCategoryModal={() => { setIsCategoryModalOpen(false); }}
        onClosePublishModal={() => { setIsPublishModalOpen(false); }}
        onCategoryCreated={(cat) => {
          setAddedCategories((prev) => [cat, ...prev]);
          editor.setCategoryId(cat.id);
        }}
        onConfirmPublish={handleConfirmPublish}
      />
    </div>
  );
}
