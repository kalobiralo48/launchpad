"use client";

import {
  BarChart3Icon,
  CalendarIcon,
  CheckCircleIcon,
  Code2Icon,
  DatabaseIcon,
  FileTextIcon,
  FolderGit2Icon,
  GripVerticalIcon,
  HomeIcon,
  LightbulbIcon,
  MapPinIcon,
  PanelLeftIcon,
  RocketIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react";
import React, { useState, type JSX } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";

import type { OnboardingFormData } from "../types/onboarding";

import { OrbitalIdentityBackdrop } from "./orbital-identity-backdrop";

export function ProfilePreviewMock({ formData }: { formData: OnboardingFormData }): JSX.Element {
  const displayName = formData.name.trim() || formData.username || "Jordan Lee";
  const handle = formData.username || "jordanlee";

  return (
    <div className="relative flex w-full items-center justify-center py-12 sm:py-16">
      <OrbitalIdentityBackdrop />

      <div className="relative z-10 w-full max-w-[375px] rounded-2xl border border-border/60 bg-card/95 px-6 py-5 shadow-[0_18px_48px_-14px_color-mix(in_oklch,var(--foreground)_10%,transparent)] backdrop-blur-md">
        <div className="flex items-center gap-4">
          <Avatar className="size-16 shrink-0 bg-muted/90 after:border-0">
            {formData.image ? (
              <AvatarImage src={formData.image} alt={displayName} />
            ) : null}
            <AvatarFallback className="bg-muted/90 text-muted-foreground/60">
              <UserIcon className="size-8 fill-current" />
            </AvatarFallback>
          </Avatar>

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-center gap-2">
              <span className="truncate font-secondary text-xl font-medium tracking-tight text-foreground">
                {displayName}
              </span>
              <span
                className="size-2.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.65)]"
                aria-hidden="true"
              />
            </div>

            <span className="mt-0.5 truncate text-xs text-muted-foreground">
              @{handle}
            </span>

            <div className="mt-3 flex items-center gap-2 text-[11px] text-muted-foreground/85">
              <span className="inline-flex items-center gap-1">
                <MapPinIcon className="size-3 shrink-0 text-muted-foreground/70" />
                <span>Workspace</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <CalendarIcon className="size-3 shrink-0 text-muted-foreground/70" />
                <span>Joined {formData.joinedYear}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ThemePreviewMock({ formData }: { formData: OnboardingFormData }): JSX.Element {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card p-5 shadow-lg">
      <div className="flex items-center justify-between border-b border-border/50 pb-3">
        <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
          Theme Contrast Surface
        </span>
        <span className="font-mono text-xs text-foreground uppercase">{formData.themePreference}</span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="flex flex-col gap-1 rounded-xl border border-border/60 bg-background p-2.5">
          <span className="text-[10px] text-muted-foreground">Total Views</span>
          <span className="text-sm font-semibold text-foreground">128.4k</span>
        </div>
        <div className="flex flex-col gap-1 rounded-xl border border-border/60 bg-muted/40 p-2.5">
          <span className="text-[10px] text-muted-foreground">Subscribers</span>
          <span className="text-sm font-semibold text-foreground">4,921</span>
        </div>
        <div className="flex flex-col gap-1 rounded-xl border border-border/60 bg-background p-2.5">
          <span className="text-[10px] text-muted-foreground">Performance</span>
          <span className="text-sm font-semibold text-emerald-500">99.8%</span>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-border/50 bg-muted/20 p-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Interactive Palette</span>
          <span className="font-mono text-[10px] text-muted-foreground">OKLCH Semantic Tokens</span>
        </div>
        <div className="flex items-center gap-1.5 h-6">
          <div className="h-full flex-1 rounded-xs bg-primary" title="Primary" />
          <div className="h-full flex-1 rounded-xs bg-foreground" title="Foreground" />
          <div className="h-full flex-1 rounded-xs bg-muted" title="Muted" />
          <div className="h-full flex-1 rounded-xs bg-card border border-border/60" title="Card" />
          <div className="h-full flex-1 rounded-xs bg-emerald-500" title="Success Accent" />
        </div>
      </div>
    </div>
  );
}

export function SidebarPreviewMock(): JSX.Element {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-4 shadow-lg">
      <div className="flex items-center justify-between border-b border-border/50 pb-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCollapsed((prev) => !prev);
            }}
            className="flex items-center gap-1 rounded-md border border-border/60 bg-muted/30 px-2 py-1 text-[11px] text-foreground hover:bg-muted/60 transition-colors"
          >
            <PanelLeftIcon className="size-3.5" />
            <span>{collapsed ? "Expand" : "Collapse"} Rail</span>
          </button>
        </div>
        <span className="text-[10px] font-mono text-muted-foreground">Press ⌘B / ⌘K</span>
      </div>

      <div className="flex rounded-md border border-border/60 bg-background/50 p-2 min-h-[180px]">
        <div className={`flex flex-col gap-1 transition-all ${collapsed ? "w-10" : "w-44"}`}>
          <div className="flex items-center gap-2 rounded-md bg-muted/50 px-2.5 py-1.5 text-xs font-medium text-foreground">
            <HomeIcon className="size-4 shrink-0" />
            {!collapsed && <span>Overview</span>}
          </div>
          <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted/30">
            <BarChart3Icon className="size-4 shrink-0" />
            {!collapsed && <span>Analytics</span>}
          </div>
          <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted/30">
            <FileTextIcon className="size-4 shrink-0" />
            {!collapsed && <span>Blog CMS</span>}
          </div>
          <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted/30">
            <FolderGit2Icon className="size-4 shrink-0" />
            {!collapsed && <span>Projects</span>}
          </div>
          <div className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted/30">
            <SettingsIcon className="size-4 shrink-0" />
            {!collapsed && <span>Settings</span>}
          </div>
        </div>

        <div className="flex-1 border-l border-border/40 pl-3 flex flex-col justify-center items-center text-center">
          <span className="text-xs font-medium text-foreground">Canvas View</span>
          <span className="text-[10px] text-muted-foreground mt-0.5">
            {collapsed ? "Rail compact mode active" : "Full navigation mode active"}
          </span>
        </div>
      </div>
    </div>
  );
}

export function BlogPreviewMock(): JSX.Element {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-4 shadow-lg">
      <div className="flex items-center justify-between border-b border-border/50 pb-2">
        <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
          <DatabaseIcon className="size-3.5 text-primary" />
          <span>Postgres Block CMS</span>
        </div>
        <span className="rounded-md bg-muted/50 px-2 py-0.5 text-[10px] font-mono text-muted-foreground">
          JSONB AST Schema
        </span>
      </div>

      <div className="flex flex-col gap-2 rounded-md border border-border/60 bg-background/60 p-3 text-xs">
        <div className="flex items-center gap-2 rounded-md border border-border/40 bg-card/60 p-2">
          <GripVerticalIcon className="size-3.5 text-muted-foreground/60 cursor-grab" />
          <span className="font-semibold text-foreground text-xs"># Next-Gen Application Architecture</span>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-border/40 bg-card/60 p-2 text-muted-foreground">
          <GripVerticalIcon className="size-3.5 text-muted-foreground/60 cursor-grab" />
          <p className="text-[11px] leading-relaxed">
            Every article is parsed into structured AST nodes stored in PostgreSQL, allowing effortless querying and search indexing.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 p-2 text-amber-600 dark:text-amber-400">
          <LightbulbIcon className="size-3.5 shrink-0" />
          <span className="text-[11px]">Interactive Callout Block • Press &apos;/&apos; to change block type</span>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-border/60 bg-muted/40 p-2 font-mono text-[10px] text-foreground">
          <Code2Icon className="size-3.5 shrink-0 text-muted-foreground" />
          <span>const post = await db.query.posts.findFirst();</span>
        </div>
      </div>
    </div>
  );
}

export function LaunchPreviewMock({ formData }: { formData: OnboardingFormData }): JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border/60 bg-card p-6 text-center shadow-lg">
      <div className="flex size-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary shadow-xs animate-pulse">
        <RocketIcon className="size-7" />
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-foreground">All Systems Initialized</span>
        <span className="text-xs text-muted-foreground">
          Welcome aboard, @{formData.username || "user"}! Your workspace is primed and ready.
        </span>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-mono">
        <CheckCircleIcon className="size-3.5 text-emerald-500" />
        <span>PostgreSQL Connected • Modern Auth • Dynamic Theme</span>
      </div>
    </div>
  );
}
