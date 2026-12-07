import { AlertTriangle, ArrowLeft, CheckCircle2, Settings } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { JSX } from "react";

import { UnsubscribeRouterSync } from "@/features/blog/components/public/unsubscribe-router-sync";
import { unsubscribeByToken } from "@/features/blog/services/notification-actions";

export const metadata: Metadata = {
  title: "Unsubscribe from Article Alerts • Launchpad",
  description: "Manage your Launchpad blog email newsletter subscription.",
  robots: { index: false, follow: false },
};

export const instant = false;

interface UnsubscribePageProps {
  searchParams: Promise<{
    token?: string;
  }>;
}

export default async function BlogUnsubscribePage({
  searchParams,
}: UnsubscribePageProps): Promise<JSX.Element> {
  const { token } = await searchParams;
  const result = token ? await unsubscribeByToken(token) : { success: false };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-background px-4 py-12">
      <UnsubscribeRouterSync shouldRefresh={result.success} />
      <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card p-6 text-center shadow-sm sm:p-8">
        {result.success ? (
          <div className="space-y-4">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-secondary text-xl font-bold tracking-tight text-foreground">
                You&apos;ve been unsubscribed
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {result.email ? (
                  <>
                    <span className="font-medium text-foreground">{result.email}</span>{" "}
                    will no longer receive published blog article email alerts from Launchpad.
                  </>
                ) : (
                  "You will no longer receive published blog article email alerts from Launchpad."
                )}
              </p>
            </div>
            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
              <Link
                href="/blog"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
              >
                <ArrowLeft className="size-3.5" />
                Back to Blog
              </Link>
              <Link
                href="/dashboard/settings"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-background px-5 text-xs font-medium text-foreground transition-colors hover:bg-muted/50"
              >
                <Settings className="size-3.5" />
                Email Settings
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="size-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                Invalid unsubscribe link
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                This unsubscribe link is missing, malformed, or no longer associated with an account. You can always manage article email alerts directly in your settings.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 pt-2 sm:flex-row sm:justify-center">
              <Link
                href="/dashboard/settings"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
              >
                <Settings className="size-3.5" />
                Notification Settings
              </Link>
              <Link
                href="/blog"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-background px-5 text-xs font-medium text-foreground transition-colors hover:bg-muted/50"
              >
                <ArrowLeft className="size-3.5" />
                Back to Blog
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
