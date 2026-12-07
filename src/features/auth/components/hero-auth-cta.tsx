"use client";

import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";
import type { JSX } from "react";

import { Skeleton } from "@/shared/components/ui/skeleton";
import { useDialog } from "@/shared/hooks/use-dialog";

import { authClient } from "../client";

import { AuthDialog } from "./auth-dialog";

const PRIMARY_CTA_CLASS =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_10px_28px_-6px_color-mix(in_oklch,var(--primary)_45%,transparent)] transition-all hover:bg-primary/90 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

const SECONDARY_CTA_CLASS =
  "inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-semibold text-foreground shadow-2xs transition-all hover:border-foreground/30 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

function renderPrimaryAction({
  isPending,
  isSignedIn,
  onOpenSignUp,
}: {
  isPending: boolean;
  isSignedIn: boolean;
  onOpenSignUp: () => void;
}): JSX.Element {
  if (isPending) {
    return (
      <Skeleton
        className="h-11 w-36 rounded-full bg-muted"
        aria-label="Loading action"
      />
    );
  }

  if (isSignedIn) {
    return (
      <Link href="/dashboard" className={PRIMARY_CTA_CLASS}>
        <span>Go to dashboard</span>
        <ArrowUpRightIcon className="size-4" />
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpenSignUp}
      className={PRIMARY_CTA_CLASS}
    >
      <span>Get started</span>
      <ArrowRightIcon className="size-4" />
    </button>
  );
}

export function HeroAuthCta(): JSX.Element {
  const { data: session, isPending } = authClient.useSession();
  const { openDialog } = useDialog();

  const handleOpenSignUp = (): void => {
    openDialog(
      AuthDialog,
      { initialMode: "sign-up", redirectUrl: "/dashboard" },
      { className: "rounded-3xl sm:p-8 max-w-[440px]" },
    );
  };

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {renderPrimaryAction({
        isPending,
        isSignedIn: Boolean(session?.user),
        onOpenSignUp: handleOpenSignUp,
      })}

      <Link href="/docs/features/shared-ui" className={SECONDARY_CTA_CLASS}>
        Explore components
      </Link>
    </div>
  );
}
