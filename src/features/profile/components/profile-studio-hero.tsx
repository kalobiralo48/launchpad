"use client";

import {
  CameraIcon,
  ImageIcon,
  Loader2Icon,
  PencilIcon,
  ShieldAlertIcon,
  ShieldCheckIcon,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useOptimistic, useRef, useState, useTransition } from "react";

import { syncAuthClientSession } from "@/features/auth/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";

import { updateProfileAction } from "../services/profile-actions";
import { uploadProfileMedia } from "../utils/upload-media";

import { ProfileEditDialog } from "./profile-edit-dialog";

export interface ProfileStudioHeroProps {
  user: {
    id: string;
    name: string;
    username?: string | null;
    email: string;
    image?: string | null;
    bannerImage?: string | null;
    twoFactorEnabled?: boolean | null;
    createdAt?: Date | string | null;
  };
}

function formatJoinedLabel(createdAt?: Date | string | null): string {
  if (!createdAt) return "Recent member";
  const date = typeof createdAt === "string" ? new Date(createdAt) : createdAt;
  if (Number.isNaN(date.getTime())) return "Recent member";
  const formatted = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(date);
  return `Joined ${formatted}`;
}

function CoverBannerSection({
  bannerImage,
  user,
  onError,
}: {
  bannerImage?: string | null;
  user: ProfileStudioHeroProps["user"];
  onError: (msg: string | null) => void;
}): React.JSX.Element {
  const router = useRouter();
  const [currentCover, setOptimisticCover] = useOptimistic(
    bannerImage ?? null,
    (_state, next: string | null) => next,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [, startTransition] = useTransition();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCoverChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;

    onError(null);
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
          onError(res.error);
          return;
        }
        await syncAuthClientSession();
        router.refresh();
      });
    } catch (err) {
      onError(err instanceof Error ? err.message : "Cover upload failed");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="relative h-44 w-full overflow-hidden bg-muted/30 sm:h-52">
      {currentCover ? (
        <Image
          src={currentCover}
          alt="Member cover banner"
          fill
          priority
          sizes="(max-width: 1152px) 100vw, 1152px"
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-primary/5 to-muted/50" />
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-card/30 via-transparent to-black/10" />

      <div className="absolute top-3.5 right-3.5 z-10 sm:top-4 sm:right-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          aria-label="Upload Cover Image"
          className="hidden"
          onChange={(e) => {
            void handleCoverChange(e);
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className="h-8 gap-1.5 rounded-full border-border/60 bg-background/85 px-3.5 text-xs font-medium text-foreground shadow-xs backdrop-blur-md hover:bg-background"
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
  );
}

function HeroAvatarSection({
  user,
  onError,
}: {
  user: ProfileStudioHeroProps["user"];
  onError: (msg: string | null) => void;
}): React.JSX.Element {
  const router = useRouter();
  const [currentAvatar, setOptimisticAvatar] = useOptimistic(
    user.image ?? null,
    (_state, next: string | null) => next,
  );
  const [isAvatarUploading, setIsAvatarUploading] = useState(false);
  const [, startTransition] = useTransition();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const initial = user.name ? user.name.charAt(0).toUpperCase() : "M";

  const handleAvatarChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;

    onError(null);
    setIsAvatarUploading(true);
    try {
      const uploadedUrl = await uploadProfileMedia(file);
      startTransition(async () => {
        setOptimisticAvatar(uploadedUrl);
        const res = await updateProfileAction({
          name: user.name,
          username: user.username ?? "user",
          image: uploadedUrl,
          bannerImage: user.bannerImage ?? undefined,
        });
        if (!res.success) {
          onError(res.error);
          return;
        }
        await syncAuthClientSession();
        router.refresh();
      });
    } catch (err) {
      onError(err instanceof Error ? err.message : "Avatar upload failed");
    } finally {
      setIsAvatarUploading(false);
      if (avatarInputRef.current) {
        avatarInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="relative -mt-12 w-fit shrink-0 sm:-mt-14">
      <Avatar className="size-24 rounded-full border-4 border-card bg-muted shadow-md sm:size-28">
        {currentAvatar ? (
          <AvatarImage src={currentAvatar} alt={user.name} className="object-cover" />
        ) : null}
        <AvatarFallback className="bg-primary/10 font-secondary text-2xl font-bold text-primary">
          {initial}
        </AvatarFallback>
      </Avatar>

      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        aria-label="Upload Avatar"
        className="hidden"
        onChange={(e) => {
          void handleAvatarChange(e);
        }}
      />
      <button
        type="button"
        aria-label="Change Avatar Photo"
        disabled={isAvatarUploading}
        onClick={() => avatarInputRef.current?.click()}
        className="absolute right-0.5 bottom-0.5 flex size-8 cursor-pointer items-center justify-center rounded-full border border-border/70 bg-background text-foreground shadow-xs transition-colors hover:bg-muted disabled:opacity-50"
      >
        {isAvatarUploading ? (
          <Loader2Icon className="size-3.5 animate-spin" />
        ) : (
          <CameraIcon className="size-3.5" />
        )}
      </button>
    </div>
  );
}

export function ProfileStudioHero({
  user,
}: ProfileStudioHeroProps): React.JSX.Element {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const handle = user.username ? `@${user.username}` : "@member";
  const is2FA = Boolean(user.twoFactorEnabled);

  return (
    <section className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs">
      <CoverBannerSection
        bannerImage={user.bannerImage}
        user={user}
        onError={setErrorMsg}
      />

      <div className="px-5 pb-6 sm:px-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
            <HeroAvatarSection user={user} onError={setErrorMsg} />

            <div className="space-y-1.5 pb-0.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-secondary text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  {user.name}
                </h1>
                <span className="rounded-full border border-border/70 bg-muted/50 px-2.5 py-0.5 font-mono text-xs font-medium text-muted-foreground">
                  {handle}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{user.email}</span>
                <span aria-hidden="true">•</span>
                <span>{formatJoinedLabel(user.createdAt)}</span>
                {is2FA ? (
                  <Badge
                    variant="outline"
                    className="gap-1 border-emerald-500/25 bg-emerald-500/10 px-2 py-0 text-[10px] font-medium text-emerald-600 dark:text-emerald-400"
                  >
                    <ShieldCheckIcon className="size-3" />
                    <span>2FA Protected</span>
                  </Badge>
                ) : (
                  <Badge
                    variant="outline"
                    className="gap-1 border-amber-500/25 bg-amber-500/10 px-2 py-0 text-[10px] font-medium text-amber-600 dark:text-amber-400"
                  >
                    <ShieldAlertIcon className="size-3" />
                    <span>2FA Off</span>
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setIsEditOpen(true);
            }}
            className="w-fit gap-1.5 rounded-full border-border/70 px-4 text-xs font-medium shadow-2xs hover:bg-muted/60"
          >
            <PencilIcon className="size-3.5 text-primary" />
            <span>Edit Profile</span>
          </Button>
        </div>

        {errorMsg ? (
          <p className="mt-3 text-xs font-medium text-destructive">{errorMsg}</p>
        ) : null}
      </div>

      <ProfileEditDialog
        user={user}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />
    </section>
  );
}

