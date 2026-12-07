"use client";

import { BellRing, CheckIcon, Loader2, MailCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type JSX, startTransition, useOptimistic, useState } from "react";

import { authClient, syncAuthClientSession } from "@/features/auth/client";
import { AuthDialog } from "@/features/auth/components/auth-dialog";
import { useDialog } from "@/shared/hooks/use-dialog";

import { toggleBlogEmailSubscriptionAction } from "../../services/notification-actions";

interface BlogSubscribeCardProps {
  initialSubscribed?: boolean;
}

interface SubscribeActionProps {
  isSessionPending: boolean;
  isSignedIn: boolean;
  subscribed: boolean;
  isUpdating: boolean;
  onSignIn: () => void;
  onToggle: (next: boolean) => void;
}

function SubscribeActionControls({
  isSessionPending,
  isSignedIn,
  subscribed,
  isUpdating,
  onSignIn,
  onToggle,
}: SubscribeActionProps): JSX.Element {
  if (isSessionPending) {
    return <div className="h-9 w-36 animate-pulse rounded-full bg-muted" />;
  }

  if (!isSignedIn) {
    return (
      <button
        type="button"
        onClick={onSignIn}
        className="inline-flex h-9 items-center justify-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 cursor-pointer"
      >
        <BellRing className="size-3.5" />
        Sign in to subscribe
      </button>
    );
  }

  if (subscribed) {
    return (
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
          <CheckIcon className="size-3.5" />
          Subscribed to email alerts
        </span>
        <button
          type="button"
          disabled={isUpdating}
          onClick={() => {
            onToggle(false);
          }}
          className="inline-flex h-9 items-center justify-center rounded-full border border-border bg-background px-3.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground disabled:opacity-50 cursor-pointer"
        >
          {isUpdating ? <Loader2 className="mr-1.5 size-3.5 animate-spin" /> : null}
          Unsubscribe
        </button>
        <Link
          href="/dashboard/settings"
          className="text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          Notification settings
        </Link>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={isUpdating}
      onClick={() => {
        onToggle(true);
      }}
      className="inline-flex h-9 items-center justify-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
    >
      {isUpdating ? (
        <Loader2 className="size-3.5 animate-spin" />
      ) : (
        <MailCheck className="size-3.5" />
      )}
      Subscribe to new articles
    </button>
  );
}

export function BlogSubscribeCard({
  initialSubscribed = false,
}: BlogSubscribeCardProps): JSX.Element {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const { openDialog } = useDialog();
  const [subscribed, setOptimisticSubscribed] = useOptimistic(
    initialSubscribed,
    (_state: boolean, next: boolean) => next,
  );
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handleToggle(next: boolean): void {
    setIsUpdating(true);
    setErrorMessage(null);

    startTransition(async () => {
      try {
        setOptimisticSubscribed(next);
        const res = await toggleBlogEmailSubscriptionAction({ subscribed: next });
        if (!res.success) {
          setErrorMessage(res.error);
          return;
        }
        await syncAuthClientSession();
        router.refresh();
      } catch {
        setErrorMessage("Failed to update article alert preference.");
      } finally {
        setIsUpdating(false);
      }
    });
  }

  function handleOpenSignIn(): void {
    openDialog(
      AuthDialog,
      {
        initialMode: "sign-in",
        onSuccess: () => {
          router.refresh();
        },
      },
      { className: "rounded-3xl sm:p-8 max-w-[440px]" },
    );
  }

  return (
    <section
      aria-label="Blog newsletter subscription"
      className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/85 p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between md:px-6"
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex size-6 items-center justify-center rounded-md bg-primary/10 text-primary">
            <MailCheck className="size-3.5" />
          </span>
          <h2 className="text-sm font-semibold text-foreground">
            Get new articles delivered to your inbox
          </h2>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Receive formatted technical dispatches whenever a new blueprint or guide is published. Unsubscribe anytime in one click.
        </p>
        {errorMessage ? (
          <p className="text-xs font-medium text-destructive">{errorMessage}</p>
        ) : null}
      </div>

      <div className="shrink-0">
        <SubscribeActionControls
          isSessionPending={isPending}
          isSignedIn={Boolean(session?.user)}
          subscribed={subscribed}
          isUpdating={isUpdating}
          onSignIn={handleOpenSignIn}
          onToggle={handleToggle}
        />
      </div>
    </section>
  );
}
