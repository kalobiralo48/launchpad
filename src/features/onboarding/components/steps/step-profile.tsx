"use client";

import { Loader2Icon, PlusIcon, UserIcon } from "lucide-react";
import React, { useEffect, useRef, useState, type JSX } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { readFileAsDataUri, validateAvatarFile } from "@/shared/lib/file";

import { uploadOnboardingAvatarAction } from "../../services/upload-avatar";
import type { OnboardingFormData } from "../../types/onboarding";

export interface StepProfileProps {
  formData: OnboardingFormData;
  updateFormData: (partial: Partial<OnboardingFormData>) => void;
  onUploadingChange?: (isUploading: boolean) => void;
}

function getPhotoButtonLabel(isUploading: boolean, hasImage: boolean): string {
  if (isUploading) {
    return "Uploading...";
  }
  return hasImage ? "Change photo" : "Add photo";
}

async function uploadSelectedAvatar(file: File): Promise<{ url?: string; error?: string }> {
  try {
    const dataUri = await readFileAsDataUri(file);
    const res = await uploadOnboardingAvatarAction({ fileDataUri: dataUri });
    return res.success ? { url: res.data.url } : { error: res.error };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to upload photo.",
    };
  }
}

function ProfilePhotoField({
  image,
  name,
  onImageChange,
  onUploadingChange,
}: {
  image?: string;
  name: string;
  onImageChange: (nextImage?: string) => void;
  onUploadingChange?: (isUploading: boolean) => void;
}): JSX.Element {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const blobUrlRef = useRef<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  useEffect(() => {
    return (): void => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current);
      }
    };
  }, []);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const validationError = validateAvatarFile(file);
    if (validationError) {
      setPhotoError(validationError);
      event.target.value = "";
      return;
    }

    setPhotoError(null);
    const previousImage = image;
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
    }
    const localBlobUrl = URL.createObjectURL(file);
    blobUrlRef.current = localBlobUrl;
    onImageChange(localBlobUrl);

    setIsUploading(true);
    onUploadingChange?.(true);

    const result = await uploadSelectedAvatar(file);
    if (result.url) {
      onImageChange(result.url);
    } else {
      setPhotoError(result.error ?? "Failed to upload photo.");
      onImageChange(previousImage);
    }

    setIsUploading(false);
    onUploadingChange?.(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const buttonLabel = getPhotoButtonLabel(isUploading, Boolean(image));

  return (
    <div className="flex flex-col gap-3">
      <label
        htmlFor="onboarding-avatar-input"
        className="text-xs font-medium text-foreground/80"
      >
        Profile photo
      </label>

      <div className="flex items-center gap-4">
        <Avatar className="size-12 shrink-0 bg-muted/90 after:border-0">
          {image ? (
            <AvatarImage src={image} alt={name || "Member avatar"} />
          ) : null}
          <AvatarFallback className="bg-muted/90 text-muted-foreground/60">
            <UserIcon className="size-6 fill-current" />
          </AvatarFallback>
        </Avatar>

        <div className="flex flex-col">
          <input
            ref={fileInputRef}
            id="onboarding-avatar-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Upload profile photo"
            className="hidden"
            onChange={(e) => {
              void handleFileChange(e);
            }}
          />

          <button
            type="button"
            disabled={isUploading}
            onClick={() => {
              fileInputRef.current?.click();
            }}
            className="inline-flex w-fit items-center gap-1 text-xs font-medium text-primary transition-colors hover:text-primary/85 disabled:opacity-60"
          >
            {isUploading ? (
              <Loader2Icon className="size-3.5 animate-spin" />
            ) : (
              <PlusIcon className="size-3.5" />
            )}
            <span>{buttonLabel}</span>
          </button>

          <span className="mt-0.5 text-[11px] text-muted-foreground">
            JPG, PNG or WEBP. 5MB max.
          </span>

          {photoError ? (
            <span className="mt-1 text-[11px] text-destructive">{photoError}</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function StepProfile({
  formData,
  updateFormData,
  onUploadingChange,
}: StepProfileProps): JSX.Element {
  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-col gap-1">
        <label htmlFor="onboarding-name" className="text-xs font-medium text-foreground/80">
          Full name
        </label>
        <input
          id="onboarding-name"
          type="text"
          aria-label="Full name"
          value={formData.name}
          onChange={(e) => {
            updateFormData({ name: e.target.value });
          }}
          placeholder="Jordan Lee"
          className="w-full border-0 border-b border-border bg-transparent px-0 py-2 text-[15px] text-foreground placeholder:text-muted-foreground/45 focus:border-primary focus:outline-none transition-colors"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="onboarding-username" className="text-xs font-medium text-foreground/80">
          Username
        </label>
        <div className="flex items-center gap-2 border-b border-border focus-within:border-primary transition-colors">
          <span className="text-[15px] text-muted-foreground/70 select-none">@</span>
          <input
            id="onboarding-username"
            type="text"
            aria-label="Username"
            value={formData.username}
            onChange={(e) => {
              const cleaned = e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "");
              updateFormData({ username: cleaned });
            }}
            placeholder="jordanlee"
            className="w-full border-0 bg-transparent px-0 py-2 text-[15px] text-foreground placeholder:text-muted-foreground/45 focus:outline-none"
          />
        </div>
      </div>

      <ProfilePhotoField
        image={formData.image}
        name={formData.name}
        onImageChange={(nextImage) => {
          updateFormData({ image: nextImage });
        }}
        onUploadingChange={onUploadingChange}
      />
    </div>
  );
}
