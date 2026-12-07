"use client";

import { Loader2Icon, PlusIcon, XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState, type JSX } from "react";

import { Button } from "@/shared/components/ui/button";

import { createCategoryAction } from "../../services/category-actions";
import type { BlogCategorySummary } from "../../types/blog";
import { slugify } from "../../utils/slugify";

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCategoryCreated: (category: BlogCategorySummary) => void;
}

function CategoryFormFields({
  name,
  slug,
  description,
  color,
  onChangeName,
  onChangeSlug,
  onChangeDescription,
  onChangeColor,
}: {
  name: string;
  slug: string;
  description: string;
  color: string;
  onChangeName: (val: string) => void;
  onChangeSlug: (val: string) => void;
  onChangeDescription: (val: string) => void;
  onChangeColor: (val: string) => void;
}): JSX.Element {
  return (
    <>
      <div className="flex flex-col gap-1">
        <label htmlFor="cat-name" className="text-xs font-medium text-foreground">
          Name
        </label>
        <input
          id="cat-name"
          type="text"
          aria-label="Category name"
          required
          placeholder="e.g. Architecture"
          value={name}
          onChange={(e) => {
            onChangeName(e.target.value);
          }}
          className="h-8 rounded-md border border-border bg-background px-2.5 text-xs text-foreground outline-none focus:border-foreground"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="cat-slug" className="text-xs font-medium text-foreground">
          Slug
        </label>
        <input
          id="cat-slug"
          type="text"
          aria-label="Category slug"
          placeholder="architecture"
          value={slug}
          onChange={(e) => {
            onChangeSlug(e.target.value);
          }}
          className="h-8 rounded-md border border-border bg-background px-2.5 font-mono text-xs text-foreground outline-none focus:border-foreground"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="cat-desc" className="text-xs font-medium text-foreground">
          Description (Optional)
        </label>
        <textarea
          id="cat-desc"
          rows={2}
          aria-label="Category description"
          placeholder="Brief description of this topic"
          value={description}
          onChange={(e) => {
            onChangeDescription(e.target.value);
          }}
          className="resize-none rounded-md border border-border bg-background p-2 text-xs text-foreground outline-none focus:border-foreground"
        />
      </div>

      <div className="flex items-center gap-2 pt-1">
        <label htmlFor="cat-color" className="text-xs text-muted-foreground">
          Badge Color:
        </label>
        <input
          id="cat-color"
          type="color"
          aria-label="Category color"
          value={color}
          onChange={(e) => {
            onChangeColor(e.target.value);
          }}
          className="size-6 cursor-pointer rounded-xs border-0 bg-transparent p-0"
        />
      </div>
    </>
  );
}

export function CategoryModal({
  isOpen,
  onClose,
  onCategoryCreated,
}: CategoryModalProps): JSX.Element | null {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#3b82f6");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleClose = (): void => {
    setName("");
    setSlug("");
    setDescription("");
    setColor("#3b82f6");
    setErrorMessage(null);
    onClose();
  };

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    const res = await createCategoryAction({
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim() || undefined,
      color,
    });

    setIsSubmitting(false);

    if (!res.success) {
      setErrorMessage(res.error);
      return;
    }

    onCategoryCreated({
      id: res.data.id,
      name: name.trim(),
      slug: res.data.slug,
      color,
      icon: null,
    });

    router.refresh();
    handleClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-sm rounded-2xl border border-border/60 bg-card p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
          <span className="font-secondary text-sm font-semibold text-foreground">Create New Category</span>
          <button
            type="button"
            aria-label="Close modal"
            onClick={handleClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <XIcon className="size-4" />
          </button>
        </div>

        {errorMessage ? (
          <div className="mt-2.5 rounded-xl border border-destructive/40 bg-destructive/10 p-2.5 text-xs text-destructive">
            {errorMessage}
          </div>
        ) : null}

        <form onSubmit={(e) => { void handleSubmit(e); }} className="mt-4 flex flex-col gap-3">
          <CategoryFormFields
            name={name}
            slug={slug}
            description={description}
            color={color}
            onChangeName={(v) => {
              setName(v);
              setSlug(slugify(v));
            }}
            onChangeSlug={setSlug}
            onChangeDescription={setDescription}
            onChangeColor={setColor}
          />

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={handleClose} className="rounded-full px-4">
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting || !name.trim()} className="rounded-full bg-primary px-4 text-primary-foreground hover:bg-primary/90">
              {isSubmitting ? (
                <>
                  <Loader2Icon className="size-3.5 animate-spin" />
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <PlusIcon className="size-3.5" />
                  <span>Create</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
