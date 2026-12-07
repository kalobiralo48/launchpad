"use client";

import {
  BellRing,
  ClockIcon,
  FileTextIcon,
  InfoIcon,
  Loader2Icon,
  MailIcon,
  SendIcon,
} from "lucide-react";
import Image from "next/image";
import React, { useEffect, useState } from "react";

import { Button } from "@/shared/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Switch } from "@/shared/components/ui/switch";

import {
  getPublishAudienceCountsAction,
  type PublishAudienceCounts,
} from "../../services/notification-actions";

export interface PublishNotifyOptions {
  notifyPush: boolean;
  notifyEmail: boolean;
}

export interface PublishNotifyDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (options: PublishNotifyOptions) => Promise<void>;
  isSubmitting: boolean;
  wasAlreadyPublished: boolean;
  title: string;
  excerpt: string;
  coverImage: string | null;
  categoryName: string | null;
  readingTime: number;
}

interface AudienceToggleCardProps {
  icon: typeof BellRing;
  title: string;
  audienceText: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onCheckedChange: (checked: boolean) => void;
}

function AudienceToggleCard({
  icon: Icon,
  title,
  audienceText,
  description,
  checked,
  disabled,
  onCheckedChange,
}: AudienceToggleCardProps): React.JSX.Element {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border/70 bg-card/60 p-3.5 transition-colors hover:bg-muted/25">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" />
        </div>
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-foreground">{title}</span>
            <span className="rounded-full border border-border bg-muted/60 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              {audienceText}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
        </div>
      </div>

      <Switch
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
        aria-label={title}
      />
    </div>
  );
}

function formatDeviceCount(count: number | undefined, isLoading: boolean): string {
  if (isLoading) return "Checking devices...";
  const value = count ?? 0;
  return value === 1 ? "1 subscribed device" : `${value} subscribed devices`;
}

function formatMemberCount(count: number | undefined, isLoading: boolean): string {
  if (isLoading) return "Checking members...";
  const value = count ?? 0;
  return value === 1 ? "1 subscribed member" : `${value} subscribed members`;
}

function resolveConfirmLabel(
  wasAlreadyPublished: boolean,
  hasNotification: boolean,
): string {
  if (hasNotification) {
    return wasAlreadyPublished ? "Save & Notify" : "Publish & Notify";
  }
  return wasAlreadyPublished ? "Save Changes" : "Publish Post";
}

interface ArticlePreviewCardProps {
  title: string;
  excerpt: string;
  coverImage: string | null;
  categoryName: string | null;
  readingTime: number;
}

function ArticlePreviewCard({
  title,
  excerpt,
  coverImage,
  categoryName,
  readingTime,
}: ArticlePreviewCardProps): React.JSX.Element {
  const displayExcerpt =
    excerpt.trim().length > 0
      ? excerpt.trim()
      : "No summary excerpt provided — readers will see your article title and reading time.";

  return (
    <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-muted/25 p-3">
      {coverImage ? (
        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-border/50 bg-muted">
          <Image
            src={coverImage}
            alt={title || "Article cover"}
            fill
            className="object-cover"
          />
        </div>
      ) : (
        <div className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg border border-border/50 bg-muted/60 text-muted-foreground">
          <FileTextIcon className="size-5" />
        </div>
      )}

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-muted-foreground">
          {categoryName ? (
            <span className="rounded bg-primary/10 px-1.5 py-0.5 text-primary">
              {categoryName}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <ClockIcon className="size-3" />
            {readingTime} min read
          </span>
        </div>
        <p className="truncate text-sm font-semibold text-foreground">
          {title.trim() || "Untitled Article"}
        </p>
        <p className="line-clamp-2 text-xs text-muted-foreground">{displayExcerpt}</p>
      </div>
    </div>
  );
}

function PublishNotifyBody({
  onClose,
  onConfirm,
  isSubmitting,
  wasAlreadyPublished,
  title,
  excerpt,
  coverImage,
  categoryName,
  readingTime,
}: Omit<PublishNotifyDialogProps, "isOpen">): React.JSX.Element {
  const [notifyPush, setNotifyPush] = useState(!wasAlreadyPublished);
  const [notifyEmail, setNotifyEmail] = useState(!wasAlreadyPublished);
  const [counts, setCounts] = useState<PublishAudienceCounts | null>(null);
  const [isLoadingCounts, setIsLoadingCounts] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void getPublishAudienceCountsAction().then((res) => {
      if (cancelled) return;
      if (res.success) {
        setCounts(res.data);
      }
      setIsLoadingCounts(false);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const hasNotification = notifyPush || notifyEmail;

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {wasAlreadyPublished ? "Update Published Article" : "Publish & Notify Subscribers"}
        </DialogTitle>
        <DialogDescription>
          {wasAlreadyPublished
            ? "Save edits to your published post and optionally re-notify subscribed readers."
            : "Review your article summary and choose how to notify subscribed members."}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4">
        <ArticlePreviewCard
          title={title}
          excerpt={excerpt}
          coverImage={coverImage}
          categoryName={categoryName}
          readingTime={readingTime}
        />

        {/* Notification option toggles */}
        <div className="space-y-2.5">
          <AudienceToggleCard
            icon={BellRing}
            title="Browser Push Notification"
            audienceText={formatDeviceCount(counts?.pushDeviceCount, isLoadingCounts)}
            description="Send an instant desktop and mobile Web Push alert with a direct link to this article."
            checked={notifyPush}
            disabled={isSubmitting}
            onCheckedChange={setNotifyPush}
          />

          <AudienceToggleCard
            icon={MailIcon}
            title="Formatted Email Newsletter"
            audienceText={formatMemberCount(counts?.emailSubscriberCount, isLoadingCounts)}
            description="Dispatch a rich editorial email dispatch to verified members subscribed to article alerts."
            checked={notifyEmail}
            disabled={isSubmitting}
            onCheckedChange={setNotifyEmail}
          />
        </div>

        {wasAlreadyPublished && !hasNotification ? (
          <div className="flex items-start gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
            <InfoIcon className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <span>
              Alerts default to off when editing an already-published post to prevent duplicate notifications.
            </span>
          </div>
        ) : null}
      </div>

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          type="button"
          disabled={isSubmitting}
          onClick={() => {
            void onConfirm({ notifyPush, notifyEmail });
          }}
          className="gap-1.5"
        >
          {isSubmitting ? (
            <Loader2Icon className="size-3.5 animate-spin" />
          ) : (
            <SendIcon className="size-3.5" />
          )}
          <span>{resolveConfirmLabel(wasAlreadyPublished, hasNotification)}</span>
        </Button>
      </DialogFooter>
    </>
  );
}

export function PublishNotifyDialog({
  isOpen,
  onClose,
  ...rest
}: PublishNotifyDialogProps): React.JSX.Element {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !rest.isSubmitting) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-lg">
        {isOpen ? <PublishNotifyBody onClose={onClose} {...rest} /> : null}
      </DialogContent>
    </Dialog>
  );
}
