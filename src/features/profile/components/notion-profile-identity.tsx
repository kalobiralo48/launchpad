"use client";

import { CameraIcon, Loader2Icon, PencilIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useOptimistic, useRef, useState, useTransition } from "react";

import { syncAuthClientSession } from "@/features/auth/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { Button } from "@/shared/components/ui/button";

import { updateProfileAction } from "../services/profile-actions";
import { uploadProfileMedia } from "../utils/upload-media";

import { ProfileEditDialog } from "./profile-edit-dialog";

interface NotionProfileIdentityProps {
  user: {
    id: string;
    name: string;
    username?: string | null;
    email: string;
    image?: string | null;
    bannerImage?: string | null;
  };
}

export function NotionProfileIdentity({
  user,
}: NotionProfileIdentityProps): React.JSX.Element {
  const router = useRouter();
  const [currentImage, setOptimisticImage] = useOptimistic(
    user.image ?? null,
    (_state, next: string | null) => next,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initial = user.name ? user.name.charAt(0).toUpperCase() : "U";

  const handleAvatarChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setIsUploading(true);
    try {
      const uploadedUrl = await uploadProfileMedia(file);

      startTransition(async () => {
        setOptimisticImage(uploadedUrl);
        const res = await updateProfileAction({
          name: user.name,
          username: user.username ?? "user",
          image: uploadedUrl,
          bannerImage: user.bannerImage ?? undefined,
        });
        if (!res.success) {
          setErrorMsg(res.error);
          return;
        }
        await syncAuthClientSession();
        router.refresh();
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Avatar upload failed");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Centered Overlapping Avatar */}
      <div className="-mt-14 sm:-mt-16 md:-mt-20 relative group">
        <Avatar className="size-28 sm:size-32 rounded-full border-4 border-background bg-card shadow-md">
          {currentImage ? (
            <AvatarImage
              src={currentImage}
              alt={user.name}
              className="object-cover"
            />
          ) : null}
          <AvatarFallback className="text-3xl font-bold bg-muted/80 text-foreground">
            {initial}
          </AvatarFallback>
        </Avatar>

        {/* Camera Upload Badge */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          aria-label="Upload Profile Avatar"
          className="hidden"
          onChange={(e) => { void handleAvatarChange(e); }}
        />
        <button
          type="button"
          aria-label="Change Avatar Photo"
          disabled={isUploading}
          onClick={() => { fileInputRef.current?.click(); }}
          className="absolute bottom-1 right-1 flex size-8 items-center justify-center rounded-full border border-border/80 bg-background text-foreground shadow-xs hover:bg-muted transition-colors cursor-pointer disabled:opacity-50"
        >
          {isUploading ? (
            <Loader2Icon className="size-4 animate-spin" />
          ) : (
            <CameraIcon className="size-4" />
          )}
        </button>
      </div>

      {/* Title & Display Name Row */}
      <div className="mt-3 text-center space-y-1">
        <h1 className="font-secondary text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          Profile
        </h1>

        <div className="flex items-center justify-center gap-2 pt-0.5">
          <span className="text-sm sm:text-base font-semibold text-muted-foreground">
            {user.name}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => { setIsEditDialogOpen(true); }}
            className="h-7 px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground gap-1 rounded-full"
          >
            <PencilIcon className="size-3" />
            <span>Edit Profile</span>
          </Button>
        </div>
        {errorMsg ? (
          <p className="text-xs font-medium text-destructive">{errorMsg}</p>
        ) : null}
      </div>

      {/* Edit Profile Modal Dialog */}
      <ProfileEditDialog
        user={user}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
      />
    </div>
  );
}
