"use client";

import { GlobeIcon, ImageIcon, Loader2Icon, Trash2Icon, UploadIcon } from "lucide-react";
import Image from "next/image";
import React, { useRef, useState } from "react";

import { Button } from "@/shared/components/ui/button";

import { uploadBlogMediaAction } from "../../services/upload-media";

export interface NotionBannerCoverProps {
  coverImage: string | null;
  onChangeCover: (url: string | null) => void;
  showSeoInspector: boolean;
  onToggleSeoInspector: () => void;
}

function CoverImagePreview({
  coverImage,
  isUploading,
  onChangeCover,
  onPickFile,
}: {
  coverImage: string;
  isUploading: boolean;
  onChangeCover: (url: string | null) => void;
  onPickFile: () => void;
}): React.JSX.Element {
  return (
    <div className="relative mb-6 h-48 w-full overflow-hidden rounded-xl border border-border/50 bg-muted/30 md:h-64 shadow-xs">
      <Image
        src={coverImage}
        alt="Article cover banner"
        fill
        className="object-cover transition-transform duration-300 group-hover/cover:scale-[1.01]"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover/cover:opacity-100 transition-opacity" />

      <div className="absolute right-3 bottom-3 flex items-center gap-2 opacity-0 group-hover/cover:opacity-100 transition-opacity">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => { onPickFile(); }}
          disabled={isUploading}
          className="h-8 gap-1.5 bg-background/80 backdrop-blur-xs text-xs font-medium"
        >
          {isUploading ? <Loader2Icon className="size-3.5 animate-spin" /> : <UploadIcon className="size-3.5" />}
          <span>Change cover</span>
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => { onChangeCover(null); }}
          disabled={isUploading}
          className="h-8 gap-1.5 bg-background/80 backdrop-blur-xs text-xs text-destructive hover:text-destructive"
        >
          <Trash2Icon className="size-3.5" />
          <span>Remove</span>
        </Button>
      </div>
    </div>
  );
}

export function NotionBannerCover({
  coverImage,
  onChangeCover,
  showSeoInspector,
  onToggleSeoInspector,
}: NotionBannerCoverProps): React.JSX.Element {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleFileSelect(file: File): Promise<void> {
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select an image file (PNG, JPG, WebP)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image size must be less than 5MB");
      return;
    }

    setUploadError(null);
    setIsUploading(true);

    try {
      const fileDataUri = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            resolve(reader.result);
          } else {
            reject(new Error("Failed to read file as data URI"));
          }
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const res = await uploadBlogMediaAction({ fileDataUri });

      if (res.success) {
        onChangeCover(res.data.url);
      } else {
        setUploadError(res.error);
      }
    } catch {
      setUploadError("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  return (
    <div className="group/cover relative w-full">
      <input
        ref={fileInputRef}
        type="file"
        aria-label="Upload cover image"
        accept="image/png,image/jpeg,image/webp,image/avif"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            void handleFileSelect(file);
          }
        }}
      />

      {coverImage ? (
        <CoverImagePreview
          coverImage={coverImage}
          isUploading={isUploading}
          onChangeCover={onChangeCover}
          onPickFile={() => { fileInputRef.current?.click(); }}
        />
      ) : null}

      {uploadError ? (
        <div className="mb-3 rounded-lg bg-destructive/10 p-2.5 text-xs text-destructive">
          {uploadError}
        </div>
      ) : null}

      <div className="flex items-center gap-3 text-xs text-muted-foreground pb-2">
        {!coverImage ? (
          <button
            type="button"
            onClick={() => { fileInputRef.current?.click(); }}
            disabled={isUploading}
            className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer"
          >
            {isUploading ? <Loader2Icon className="size-3.5 animate-spin" /> : <ImageIcon className="size-3.5" />}
            <span>Add cover</span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={onToggleSeoInspector}
          className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer"
        >
          <GlobeIcon className="size-3.5" />
          <span>{showSeoInspector ? "Hide SEO inspector" : "Show SEO inspector"}</span>
        </button>
      </div>
    </div>
  );
}
