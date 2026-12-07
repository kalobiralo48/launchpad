"use client";

import {
  BadgeCheck,
  CalendarIcon,
  GlobeIcon,
  ImageIcon,
  Link2Icon,
  Loader2Icon,
  MailIcon,
  PencilIcon,
  PhoneIcon,
  UploadIcon,
  XIcon,
} from "lucide-react";
import Image from "next/image";
import React, { useRef, useState, useTransition } from "react";

import { uploadBlogMediaAction } from "@/features/blog/services/upload-media";
import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

import { updateProfileAction } from "../services/profile-actions";

interface ProfileHeaderCardProps {
  user: {
    id: string;
    name: string;
    username?: string | null;
    email: string;
    image?: string | null;
    bannerImage?: string | null;
    createdAt?: Date | string | null;
  };
}

function SocialContactRow({ email }: { email: string }): React.JSX.Element {
  return (
    <div className="flex items-center justify-center gap-2 pt-2 text-muted-foreground">
      <a
        href={`mailto:${email}`}
        aria-label="Send email"
        title={email}
        className="flex size-7 items-center justify-center rounded-full border border-border/70 hover:border-foreground hover:text-foreground transition-colors"
      >
        <MailIcon className="size-3.5" />
      </a>
      <button
        type="button"
        aria-label="Phone contact"
        title="Phone contact not set"
        className="flex size-7 items-center justify-center rounded-full border border-border/70 hover:border-foreground hover:text-foreground transition-colors opacity-60 cursor-default"
      >
        <PhoneIcon className="size-3.5" />
      </button>
      <button
        type="button"
        aria-label="Portfolio or website"
        title="Personal website"
        className="flex size-7 items-center justify-center rounded-full border border-border/70 hover:border-foreground hover:text-foreground transition-colors opacity-60 cursor-default"
      >
        <GlobeIcon className="size-3.5" />
      </button>
      <button
        type="button"
        aria-label="Profile link"
        title="Profile link"
        className="flex size-7 items-center justify-center rounded-full border border-border/70 hover:border-foreground hover:text-foreground transition-colors opacity-60 cursor-default"
      >
        <Link2Icon className="size-3.5" />
      </button>
    </div>
  );
}

async function uploadMediaFile(file: File): Promise<string> {
  const reader = new FileReader();
  const dataUri = await new Promise<string>((resolve, reject) => {
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Read error"));
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  const res = await uploadBlogMediaAction({ fileDataUri: dataUri });
  if (res.success) {
    return res.data.url;
  }
  throw new Error(res.error);
}

function ProfileMediaUploaders({
  image,
  bannerImage,
  name,
  isUploading,
  onPickAvatar,
  onPickBanner,
  onRemoveBanner,
}: {
  image: string;
  bannerImage: string;
  name: string;
  isUploading: boolean;
  onPickAvatar: () => void;
  onPickBanner: () => void;
  onRemoveBanner: () => void;
}): React.JSX.Element {
  return (
    <div className="space-y-3 rounded-xl border border-border/60 bg-muted/20 p-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Avatar className="size-11 border border-border">
            <AvatarImage src={image} />
            <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="text-left">
            <span className="block text-xs font-semibold text-foreground">Profile Avatar</span>
            <span className="block text-[11px] text-muted-foreground">Upload to Cloudinary</span>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isUploading}
          onClick={onPickAvatar}
          className="h-7 text-xs font-medium gap-1"
        >
          {isUploading ? <Loader2Icon className="size-3 animate-spin" /> : <UploadIcon className="size-3" />}
          <span>Upload</span>
        </Button>
      </div>

      <div className="flex items-center justify-between border-t border-border/40 pt-2.5">
        <div className="flex items-center gap-2 text-left">
          <div className="relative size-11 overflow-hidden rounded-md border border-border bg-muted flex items-center justify-center shrink-0">
            {bannerImage ? (
              <Image src={bannerImage} alt="Banner" fill className="object-cover" />
            ) : (
              <ImageIcon className="size-4 text-muted-foreground" />
            )}
          </div>
          <div>
            <span className="block text-xs font-semibold text-foreground">Cover Banner</span>
            <span className="block text-[11px] text-muted-foreground">Upload to Cloudinary</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {bannerImage ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isUploading}
              onClick={onRemoveBanner}
              className="h-7 text-xs text-destructive hover:text-destructive px-2"
            >
              Remove
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUploading}
            onClick={onPickBanner}
            className="h-7 text-xs font-medium gap-1"
          >
            {isUploading ? <Loader2Icon className="size-3 animate-spin" /> : <UploadIcon className="size-3" />}
            <span>Upload</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

function HiddenFileInputs({
  avatarRef,
  bannerRef,
  onUpload,
}: {
  avatarRef: React.RefObject<HTMLInputElement | null>;
  bannerRef: React.RefObject<HTMLInputElement | null>;
  onUpload: (file: File, target: "avatar" | "banner") => void;
}): React.JSX.Element {
  return (
    <>
      <input
        ref={avatarRef}
        type="file"
        aria-label="Upload avatar image"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            onUpload(file, "avatar");
          }
        }}
      />
      <input
        ref={bannerRef}
        type="file"
        aria-label="Upload banner image"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            onUpload(file, "banner");
          }
        }}
      />
    </>
  );
}

function ProfileFormInputs({
  name,
  username,
  onChangeName,
  onChangeUsername,
}: {
  name: string;
  username: string;
  onChangeName: (v: string) => void;
  onChangeUsername: (v: string) => void;
}): React.JSX.Element {
  return (
    <>
      <div className="space-y-1.5">
        <Label htmlFor="edit-name" className="text-xs">Display Name</Label>
        <Input id="edit-name" value={name} onChange={(e) => { onChangeName(e.target.value); }} required />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="edit-username" className="text-xs">Username</Label>
        <Input id="edit-username" value={username} onChange={(e) => { onChangeUsername(e.target.value); }} required />
      </div>
    </>
  );
}

function ProfileEditInlineForm({
  initialName,
  initialUsername,
  initialImage,
  initialBannerImage,
  onCancel,
  onSuccess,
}: {
  initialName: string;
  initialUsername: string;
  initialImage: string;
  initialBannerImage: string;
  onCancel: () => void;
  onSuccess: () => void;
}): React.JSX.Element {
  const [name, setName] = useState(initialName);
  const [username, setUsername] = useState(initialUsername);
  const [image, setImage] = useState(initialImage);
  const [bannerImage, setBannerImage] = useState(initialBannerImage);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const bannerInputRef = useRef<HTMLInputElement | null>(null);

  async function handleUpload(file: File, target: "avatar" | "banner"): Promise<void> {
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file (PNG, JPG, WebP)");
      return;
    }
    setIsUploading(true);
    try {
      const url = await uploadMediaFile(file);
      if (target === "avatar") setImage(url);
      else setBannerImage(url);
    } catch {
      setError(`Failed to upload ${target} image`);
    } finally {
      setIsUploading(false);
    }
  }

  function handleSave(e: React.SyntheticEvent): void {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await updateProfileAction({
        name,
        username,
        image: image || null,
        bannerImage: bannerImage || null,
      });
      if (!result.success) {
        setError(result.error);
        return;
      }
      onSuccess();
    });
  }

  return (
    <form onSubmit={handleSave} className="p-5 space-y-4">
      <div className="flex items-center justify-between border-b border-border/50 pb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Edit Profile & Banner
        </span>
        <button
          type="button"
          aria-label="Cancel editing"
          onClick={onCancel}
          className="text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <XIcon className="size-4" />
        </button>
      </div>

      {error ? (
        <div className="rounded-md bg-destructive/10 p-2 text-xs text-destructive">{error}</div>
      ) : null}

      <HiddenFileInputs
        avatarRef={avatarInputRef}
        bannerRef={bannerInputRef}
        onUpload={(file, target) => { void handleUpload(file, target); }}
      />

      <ProfileMediaUploaders
        image={image}
        bannerImage={bannerImage}
        name={name}
        isUploading={isUploading}
        onPickAvatar={() => { avatarInputRef.current?.click(); }}
        onPickBanner={() => { bannerInputRef.current?.click(); }}
        onRemoveBanner={() => { setBannerImage(""); }}
      />

      <ProfileFormInputs
        name={name}
        username={username}
        onChangeName={setName}
        onChangeUsername={setUsername}
      />

      <div className="flex items-center justify-end gap-2 pt-2">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>Cancel</Button>
        <Button type="submit" size="sm" disabled={isPending || isUploading}>
          {isPending ? <Loader2Icon className="size-3.5 animate-spin mr-1.5" /> : null}
          <span>Save Changes</span>
        </Button>
      </div>
    </form>
  );
}

export function ProfileHeaderCard({ user }: ProfileHeaderCardProps): React.JSX.Element {
  const [isEditing, setIsEditing] = useState(false);

  const formattedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "November 2026";

  const handle = user.username ? `@${user.username}` : `@${user.email.split("@")[0]}`;

  if (isEditing) {
    return (
      <Card className="rounded-2xl border-border/70 bg-card shadow-xs overflow-hidden transition-all">
        <ProfileEditInlineForm
          initialName={user.name}
          initialUsername={user.username ?? ""}
          initialImage={user.image ?? ""}
          initialBannerImage={user.bannerImage ?? ""}
          onCancel={() => { setIsEditing(false); }}
          onSuccess={() => { setIsEditing(false); }}
        />
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border-border/70 bg-card shadow-xs overflow-hidden transition-all">
      <div className="relative h-28 w-full overflow-hidden bg-gradient-to-tr from-zinc-800 via-zinc-900 to-black p-3">
        {user.bannerImage ? (
          <Image
            src={user.bannerImage}
            alt="Profile banner"
            fill
            className="object-cover"
            priority
          />
        ) : null}
        <div className="absolute inset-0 bg-black/25" />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => { setIsEditing(true); }}
          className="absolute top-3 right-3 h-7 gap-1 rounded-full border-border/50 bg-background/85 backdrop-blur-xs text-[11px] font-medium shadow-xs hover:bg-background cursor-pointer"
        >
          <PencilIcon className="size-3" />
          <span>Edit Profile</span>
        </Button>
      </div>

      <CardContent className="relative px-5 pt-0 pb-6 text-center">
        <div className="relative -mt-12 mb-3 inline-block">
          <Avatar className="size-24 rounded-full border-4 border-card shadow-md bg-muted">
            <AvatarImage src={user.image ?? ""} alt={user.name} className="object-cover" />
            <AvatarFallback className="text-xl font-bold bg-muted text-foreground">
              {user.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="absolute bottom-1 right-1 flex size-5 items-center justify-center rounded-full bg-background shadow-xs">
            <BadgeCheck className="size-4.5 text-blue-500 fill-blue-500" />
          </div>
        </div>

        <div className="space-y-0.5">
          <h2 className="text-lg font-bold tracking-tight text-foreground truncate">
            {user.name}
          </h2>
          <p className="font-mono text-xs text-muted-foreground truncate">
            {handle}
          </p>
        </div>

        <SocialContactRow email={user.email} />

        <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground pt-3 border-t border-border/40">
          <CalendarIcon className="size-3.5 text-muted-foreground/70" />
          <span>Joined {formattedDate}</span>
        </div>
      </CardContent>
    </Card>
  );
}
