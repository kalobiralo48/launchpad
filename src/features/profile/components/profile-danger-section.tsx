"use client";

import { AlertTriangleIcon, Loader2Icon, LogOutIcon, Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState, useTransition } from "react";

import { authClient, syncAuthClientSession } from "@/features/auth/client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { cn } from "@/shared/lib/utils";

import { deleteAccountAction } from "../services/profile-actions";

export function ProfileDangerSection(): React.JSX.Element {
  const router = useRouter();
  const [isDeleting, startDeleteTransition] = useTransition();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSignOut = async (): Promise<void> => {
    setErrorMsg(null);
    setIsSigningOut(true);
    try {
      await authClient.signOut();
      router.push("/");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  };

  const handleDeleteAccount = (): void => {
    setErrorMsg(null);
    startDeleteTransition(async () => {
      const res = await deleteAccountAction();
      if (!res.success) {
        setErrorMsg(res.error);
        return;
      }
      await syncAuthClientSession();
      router.push("/");
      router.refresh();
    });
  };

  return (
    <div className="rounded-2xl border border-destructive/25 bg-destructive/5 p-5 md:p-6 shadow-xs">
      {errorMsg ? (
        <div className="mb-3 rounded-lg bg-destructive/15 p-2.5 text-xs text-destructive">
          {errorMsg}
        </div>
      ) : null}
      <div className="flex items-center gap-2 text-destructive font-semibold text-sm">
        <AlertTriangleIcon className="size-4 shrink-0" />
        <span>Danger Zone</span>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Irreversible actions related to your session and personal account data.
      </p>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-destructive/15">
        <div className="space-y-0.5">
          <span className="text-xs font-semibold text-foreground">Sign Out</span>
          <p className="text-xs text-muted-foreground">
            End your current active session, or permanently delete your account profile.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => { void handleSignOut(); }}
            disabled={isSigningOut || isDeleting}
            className="h-8 rounded-full text-xs font-medium bg-background/80"
          >
            {isSigningOut ? <Loader2Icon className="size-3.5 animate-spin mr-1.5" /> : <LogOutIcon className="size-3.5 mr-1.5" />}
            <span>Sign Out</span>
          </Button>

          <AlertDialog>
            <AlertDialogTrigger
              type="button"
              disabled={isDeleting || isSigningOut}
              className={cn(
                buttonVariants({ variant: "destructive", size: "sm" }),
                "h-8 rounded-full text-xs font-medium gap-1.5 shadow-xs cursor-pointer",
              )}
            >
              {isDeleting ? <Loader2Icon className="size-3.5 animate-spin" /> : <Trash2Icon className="size-3.5" />}
              <span>Delete Account</span>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your account and all associated blogs, sessions, and data.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-full px-4">Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteAccount}
                  className="rounded-full bg-destructive px-4 text-destructive-foreground hover:bg-destructive/90"
                >
                  Yes, Delete My Account
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}
