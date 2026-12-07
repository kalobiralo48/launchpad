"use client";

import { ImageIcon, Loader2Icon } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useOptimistic, useRef, useState, useTransition } from "react";

import { syncAuthClientSession } from "@/features/auth/client";
import { Button } from "@/shared/components/ui/button";

import { updateProfileAction } from "../services/profile-actions";
import { uploadProfileMedia } from "../utils/upload-media";

interface NotionProfileCoverProps {
  bannerImage?: string | null;
  user: {
    name: string;
    username?: string | null;
    image?: string | null;
  };
}

export function NotionProfileCover({
  bannerImage,
  user,
}: NotionProfileCoverProps): React.JSX.Element {
  const router = useRouter();
  const [currentCover, setOptimisticCover] = useOptimistic(
    bannerImage ?? null,
    (_state, next: string | null) => next,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setIsUploading(true);

    try {
      const uploadedUrl = await uploadProfileMedia(file);

      startTransition(async () => {
        setOptimisticCover(uploadedUrl);
        const res = await updateProfileAction({
          name: user.name,
          username: user.username ?? "user",
          bannerImage: uploadedUrl,
          image: user.image ?? undefined,
        });
        if (!res.success) {
          setErrorMsg(res.error);
          return;
        }
        await syncAuthClientSession();
        router.refresh();
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Cover upload failed");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="relative w-full max-w-5xl mx-auto">
      <div className="relative w-full h-56 sm:h-60 md:h-64 rounded-2xl overflow-hidden border border-border/40 shadow-xs bg-muted/30">
        {currentCover ? (
          <Image
            src={currentCover}
            alt="Profile Cover"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="object-cover transition-opacity duration-300"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-tr from-muted/80 via-muted/30 to-muted/70" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-background/20 via-transparent to-black/10 pointer-events-none" />

        {/* Change Cover Trigger */}
        <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-10">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            aria-label="Upload Cover Image"
            className="hidden"
            onChange={(e) => { void handleFileChange(e); }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="h-8 px-3 text-xs font-medium bg-background/85 hover:bg-background backdrop-blur-md border-border/60 shadow-xs gap-1.5 transition-all text-foreground"
          >
            {isUploading ? (
              <Loader2Icon className="size-3.5 animate-spin" />
            ) : (
              <ImageIcon className="size-3.5" />
            )}
            <span>{isUploading ? "Uploading..." : "Change Cover"}</span>
          </Button>
        </div>
      </div>

      {errorMsg ? (
        <p className="mt-2 text-xs text-destructive text-right pr-2">
          {errorMsg}
        </p>
      ) : null}
    </div>
  );
}
