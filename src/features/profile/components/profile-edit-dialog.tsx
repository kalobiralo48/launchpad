"use client";

import { Loader2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState, useTransition } from "react";

import { syncAuthClientSession } from "@/features/auth/client";
import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

import { updateProfileAction } from "../services/profile-actions";

interface ProfileEditDialogProps {
  user: {
    name: string;
    username?: string | null;
    image?: string | null;
    bannerImage?: string | null;
  };
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function ProfileEditForm({
  user,
  onClose,
}: {
  user: ProfileEditDialogProps["user"];
  onClose: () => void;
}): React.JSX.Element {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [username, setUsername] = useState(user.username ?? "");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>): void => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanUsername = username.trim().toLowerCase();
    if (!name.trim()) {
      setErrorMsg("Display name cannot be empty.");
      return;
    }
    if (cleanUsername.length < 3) {
      setErrorMsg("Username must be at least 3 characters.");
      return;
    }

    startTransition(async () => {
      try {
        const res = await updateProfileAction({
          name: name.trim(),
          username: cleanUsername,
          image: user.image ?? undefined,
          bannerImage: user.bannerImage ?? undefined,
        });
        if (!res.success) {
          setErrorMsg(res.error);
          return;
        }
        await syncAuthClientSession();
        router.refresh();
        onClose();
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Failed to update profile");
      }
    });
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle className="font-secondary text-base font-semibold">Edit Profile</DialogTitle>
        <DialogDescription className="text-xs text-muted-foreground">
          Update your public display name and account handle.
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4 py-2">
        {errorMsg ? (
          <div className="rounded-lg bg-destructive/10 p-2.5 text-xs text-destructive">
            {errorMsg}
          </div>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="edit-name" className="text-xs font-medium">Display Name</Label>
          <Input
            id="edit-name"
            value={name}
            onChange={(e) => { setName(e.target.value); }}
            placeholder="Your name"
            className="h-10 rounded-xl text-sm"
            disabled={isPending}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-username" className="text-xs font-medium">Handle / Username</Label>
          <div className="relative flex items-center">
            <span className="absolute left-3 text-xs text-muted-foreground">@</span>
            <Input
              id="edit-username"
              value={username}
              onChange={(e) => { setUsername(e.target.value); }}
              placeholder="handle"
              className="h-10 rounded-xl pl-7 text-sm"
              disabled={isPending}
            />
          </div>
        </div>

        <DialogFooter className="pt-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={onClose}
            className="rounded-full px-4"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={isPending}
            className="rounded-full bg-primary px-5 text-primary-foreground hover:bg-primary/90"
          >
            {isPending ? <Loader2Icon className="mr-1.5 size-3.5 animate-spin" /> : null}
            <span>Save Changes</span>
          </Button>
        </DialogFooter>
      </form>
    </>
  );
}

export function ProfileEditDialog({
  user,
  open,
  onOpenChange,
}: ProfileEditDialogProps): React.JSX.Element {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open ? (
          <ProfileEditForm
            user={user}
            onClose={() => { onOpenChange(false); }}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
