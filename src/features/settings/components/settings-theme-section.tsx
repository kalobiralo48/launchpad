"use client";

import { Check, Laptop, Moon, Sun } from "lucide-react";
import { useEffect, type JSX } from "react";

import { useLocalStorageValue } from "@/shared/hooks/use-local-storage-state";
import {
  applyThemeToDocument,
  parseThemePreference,
  THEME_STORAGE_KEY,
} from "@/shared/lib/theme";
import { cn } from "@/shared/lib/utils";

import type { ThemeMode } from "../types/settings";

const THEME_OPTIONS: Array<{
  id: ThemeMode;
  label: string;
  description: string;
  icon: typeof Sun;
}> = [
    {
      id: "light",
      label: "Light",
      description: "Bright studio canvas for daylight clarity.",
      icon: Sun,
    },
    {
      id: "dark",
      label: "Dark",
      description: "Deep obsidian surface for low-light focus.",
      icon: Moon,
    },
    {
      id: "system",
      label: "System",
      description: "Syncs automatically with your OS schedule.",
      icon: Laptop,
    },
  ];

function serializeThemeMode(mode: ThemeMode): string {
  return mode;
}

function ThemeMiniPreview({ mode }: { mode: ThemeMode }): JSX.Element {
  if (mode === "system") {
    return (
      <div className="relative h-24 w-full overflow-hidden rounded-xl border border-border/60 shadow-2xs">
        <div className="grid h-full grid-cols-2">
          {/* Light half */}
          <div className="flex flex-col gap-1.5 bg-[#f8fafc] p-2.5">
            <div className="flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-slate-300" />
              <span className="size-1.5 rounded-full bg-slate-300" />
            </div>
            <div className="h-2.5 w-10 rounded-full bg-[#2563eb]" />
            <div className="mt-1 h-8 rounded-lg border border-slate-200 bg-white p-1.5">
              <div className="h-1.5 w-8 rounded-full bg-slate-200" />
              <div className="mt-1 h-1.5 w-5 rounded-full bg-slate-100" />
            </div>
          </div>
          {/* Dark half */}
          <div className="flex flex-col gap-1.5 bg-[#0f172a] p-2.5">
            <div className="flex items-center justify-end gap-1">
              <span className="size-1.5 rounded-full bg-slate-600" />
            </div>
            <div className="h-2.5 w-10 rounded-full bg-[#3b82f6]" />
            <div className="mt-1 h-8 rounded-lg border border-slate-700 bg-[#1e293b] p-1.5">
              <div className="h-1.5 w-8 rounded-full bg-slate-600" />
              <div className="mt-1 h-1.5 w-5 rounded-full bg-slate-700" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isDark = mode === "dark";
  const mutedLineClass = isDark ? "bg-slate-700" : "bg-slate-200";
  const dotClass = isDark ? "bg-slate-700" : "bg-slate-300";

  return (
    <div
      className={cn(
        "flex h-24 w-full flex-col gap-2 overflow-hidden rounded-xl border p-2.5 shadow-2xs",
        isDark
          ? "border-slate-800 bg-[#0f172a]"
          : "border-slate-200/90 bg-[#f8fafc]",
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <span className={cn("size-1.5 rounded-full", dotClass)} />
          <span className={cn("size-1.5 rounded-full", dotClass)} />
          <span className={cn("size-1.5 rounded-full", dotClass)} />
        </div>
        <span className="h-2 w-7 rounded-full bg-[#2563eb]" />
      </div>

      <div className="flex flex-1 gap-2">
        <div
          className={cn(
            "w-8 rounded-lg border p-1.5",
            isDark ? "border-slate-800 bg-[#1e293b]" : "border-slate-200/80 bg-white",
          )}
        >
          <div className="h-1.5 w-full rounded-full bg-[#2563eb]/70" />
          <div className={cn("mt-1.5 h-1.5 w-3/4 rounded-full", mutedLineClass)} />
        </div>
        <div
          className={cn(
            "flex-1 rounded-lg border p-2",
            isDark ? "border-slate-800 bg-[#1e293b]" : "border-slate-200/80 bg-white",
          )}
        >
          <div className={cn("h-2 w-14 rounded-full", isDark ? "bg-slate-500" : "bg-slate-300")} />
          <div className={cn("mt-1.5 h-1.5 w-full rounded-full", mutedLineClass)} />
          <div className={cn("mt-1 h-1.5 w-2/3 rounded-full", isDark ? "bg-slate-700" : "bg-slate-100")} />
        </div>
      </div>
    </div>
  );
}

export function SettingsThemeSection(): JSX.Element {
  const [theme, setTheme] = useLocalStorageValue<ThemeMode>(
    THEME_STORAGE_KEY,
    "system",
    parseThemePreference,
    serializeThemeMode,
  );

  useEffect(() => applyThemeToDocument(theme), [theme]);

  function handleSelectTheme(mode: ThemeMode): void {
    setTheme(mode);
    applyThemeToDocument(mode);
  }

  return (
    <section className="space-y-3">
      {/* <div className="space-y-0.5 px-0.5">
        <h3 className="font-secondary font-medium text-foreground">
          Interface Theme
        </h3>
        <p className="text-sm text-muted-foreground font-secondary">
          Select how Launchpad renders across your workspace and documentation.
        </p>
      </div> */}

      <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-xs sm:p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const isSelected = theme === opt.id;

            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  handleSelectTheme(opt.id);
                }}
                aria-pressed={isSelected}
                className={cn(
                  "group flex flex-col gap-3 rounded-2xl border p-3 text-left transition-all",
                  isSelected
                    ? "border-primary bg-primary/4 ring-2 ring-primary/15 shadow-xs"
                    : "border-border/60 bg-background/60 hover:border-border hover:bg-muted/30",
                )}
              >
                <ThemeMiniPreview mode={opt.id} />

                <div className="flex items-start justify-between gap-2 px-0.5">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <Icon
                        className={cn(
                          "size-3.5",
                          isSelected ? "text-primary" : "",
                        )}
                      />
                      <span className="text-sm font-secondary font-medium text-foreground">
                        {opt.label}
                      </span>
                    </div>
                    <p className="text-xs font-secondary leading-relaxed text-muted-foreground">
                      {opt.description}
                    </p>
                  </div>

                  <span
                    className={cn(
                      "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border/80 bg-background text-transparent",
                    )}
                  >
                    <Check className="size-3" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
