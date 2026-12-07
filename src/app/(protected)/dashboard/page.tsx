import {
  CheckCircle2Icon,
  DatabaseIcon,
  PaletteIcon,
  PanelLeftIcon,
  SparklesIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { JSX } from "react";

import { getSession } from "@/features/auth/services/session";

export const metadata: Metadata = {
  title: "Dashboard • Launchpad",
  description: "Launchpad studio workspace dashboard",
};

export const instant = false;

function DashboardFeatureCards(): JSX.Element {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-5 shadow-2xs transition-colors hover:border-border">
        <div className="flex size-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          <PanelLeftIcon className="size-4.5" />
        </div>
        <span className="font-secondary text-sm font-semibold text-foreground">
          Modern Sidebar Layout
        </span>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Fully responsive navigation rail supporting compact modes, domain groups, pinned favorites, and keyboard shortcuts.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-5 shadow-2xs transition-colors hover:border-border">
        <div className="flex size-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          <PaletteIcon className="size-4.5" />
        </div>
        <span className="font-secondary text-sm font-semibold text-foreground">
          Multi-Theme Engine
        </span>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Semantic OKLCH color palettes with instant live switching, dark/light contrast parity, and system preference detection.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-5 shadow-2xs transition-colors hover:border-border">
        <div className="flex size-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          <DatabaseIcon className="size-4.5" />
        </div>
        <span className="font-secondary text-sm font-semibold text-foreground">
          PostgreSQL Block CMS
        </span>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Advanced document publishing powered by JSONB AST blocks, relational tags, revisions, slash menus, and code highlight.
        </p>
      </div>
    </div>
  );
}

export default async function DashboardPage(): Promise<JSX.Element> {
  const session = await getSession();
  const user = session?.user;
  const displayName = user?.name && user.name.trim().length > 0 ? user.name : "User";

  return (
    <div className="flex flex-col">
      <header className="flex h-16 items-center justify-between border-b border-border/60 px-6 sm:px-8">
        <div className="flex items-center gap-2">
          <span className="font-secondary text-sm font-semibold text-foreground">
            Workspace Overview
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/onboarding?revisit=1"
            className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-2xs transition-colors hover:bg-muted/60 hover:text-foreground"
          >
            <SparklesIcon className="size-3.5 text-primary" />
            <span>Revisit Onboarding</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-6 sm:p-8">
        <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-6 shadow-xs sm:p-7">
          <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
            <CheckCircle2Icon className="size-3.5" />
            <span>Workspace Ready</span>
          </div>
          <h1 className="font-secondary text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back, {displayName}
          </h1>
          <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Your Launchpad workspace is initialized with BetterAuth credentials, Drizzle ORM + PostgreSQL integration, dynamic theme switching, and modular feature boundaries.
          </p>
        </div>

        <DashboardFeatureCards />
      </main>
    </div>
  );
}
