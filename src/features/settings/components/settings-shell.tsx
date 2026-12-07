"use client";

import {
  Bell,
  Globe2,
  Megaphone,
  Palette,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useState, type JSX, type ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

export type SettingsCategoryId =
  | "appearance"
  | "notifications"
  | "security"
  | "regional"
  | "admin";

interface SettingsCategoryItem {
  id: SettingsCategoryId;
  label: string;
  description: string;
  icon: typeof Palette;
  keywords: string[];
}

const BASE_CATEGORIES: SettingsCategoryItem[] = [
  {
    id: "appearance",
    label: "Appearance",
    description: "Theme mode, color contrast, and app installation",
    icon: Palette,
    keywords: ["theme", "dark", "light", "system", "appearance", "install", "pwa", "app"],
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Article alerts, email digests, and push devices",
    icon: Bell,
    keywords: [
      "notifications",
      "email",
      "article",
      "alerts",
      "push",
      "device",
      "digest",
      "security",
      "marketing",
    ],
  },
  {
    id: "security",
    label: "Security & Accounts",
    description: "Connected SSO providers, passkeys, and biometrics",
    icon: ShieldCheck,
    keywords: ["security", "accounts", "google", "github", "oauth", "sso", "passkey", "biometric", "fido2"],
  },
  {
    id: "regional",
    label: "Regional",
    description: "Timezone, date formatting, and display language",
    icon: Globe2,
    keywords: ["regional", "timezone", "date", "format", "language", "locale", "localization"],
  },
];

const ADMIN_CATEGORY: SettingsCategoryItem = {
  id: "admin",
  label: "Admin Broadcast",
  description: "Dispatch push notifications to active subscribers",
  icon: Megaphone,
  keywords: ["admin", "broadcast", "push", "subscribers", "megaphone"],
};

export interface SettingsShellProps {
  appearanceSlot: ReactNode;
  notificationsSlot: ReactNode;
  securitySlot: ReactNode;
  regionalSlot: ReactNode;
  adminSlot?: ReactNode;
}

function getSlotForCategory(
  id: SettingsCategoryId,
  slots: SettingsShellProps,
): ReactNode {
  switch (id) {
    case "appearance":
      return slots.appearanceSlot;
    case "notifications":
      return slots.notificationsSlot;
    case "security":
      return slots.securitySlot;
    case "regional":
      return slots.regionalSlot;
    case "admin":
      return slots.adminSlot ?? null;
  }
}

function SettingsSearchBar({
  query,
  onChange,
  onClear,
}: {
  query: string;
  onChange: (value: string) => void;
  onClear: () => void;
}): JSX.Element {
  return (
    <div className="relative w-full sm:w-72">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={query}
        onChange={(e) => {
          onChange(e.target.value);
        }}
        placeholder="Search settings..."
        aria-label="Search settings"
        className="h-10 w-full rounded-full border border-border/70 bg-card pl-10 pr-9 text-xs text-foreground shadow-2xs outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/15"
      />
      {query ? (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}

function SettingsCategoryNav({
  categories,
  activeId,
  onSelect,
}: {
  categories: SettingsCategoryItem[];
  activeId: SettingsCategoryId;
  onSelect: (id: SettingsCategoryId) => void;
}): JSX.Element {
  return (
    <>
      {/* Mobile / Tablet horizontal pill rail */}
      <nav
        aria-label="Settings categories"
        className="flex gap-1.5 overflow-x-auto pb-2 lg:hidden"
      >
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isActive = activeId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                onSelect(cat.id);
              }}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-medium transition-all",
                isActive
                  ? "border-primary/25 bg-primary/10 font-semibold text-primary shadow-2xs"
                  : "border-border/60 bg-card text-muted-foreground hover:bg-muted/50 hover:text-foreground",
              )}
            >
              <Icon className="size-3.5 shrink-0" />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Desktop sticky sidebar rail */}
      <aside className="hidden lg:block lg:w-60 lg:shrink-0">
        <nav
          aria-label="Settings categories"
          className="sticky top-8 flex flex-col gap-1 rounded-2xl border border-border/60 bg-card/70 p-2 shadow-2xs"
        >
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  onSelect(cat.id);
                }}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition-all",
                  isActive
                    ? "bg-primary/10 font-semibold text-primary"
                    : "font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
              >
                <div
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-lg transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-2xs"
                      : "bg-muted/70 text-muted-foreground",
                  )}
                >
                  <Icon className="size-3.5" />
                </div>
                <span className="truncate">{cat.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

export function SettingsShell({
  appearanceSlot,
  notificationsSlot,
  securitySlot,
  regionalSlot,
  adminSlot,
}: SettingsShellProps): JSX.Element {
  const [activeCategory, setActiveCategory] = useState<SettingsCategoryId>("appearance");
  const [searchQuery, setSearchQuery] = useState("");

  const slots: SettingsShellProps = {
    appearanceSlot,
    notificationsSlot,
    securitySlot,
    regionalSlot,
    adminSlot,
  };

  const categories = adminSlot
    ? [...BASE_CATEGORIES, ADMIN_CATEGORY]
    : BASE_CATEGORIES;

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchingCategories = trimmedQuery
    ? categories.filter(
      (cat) =>
        cat.label.toLowerCase().includes(trimmedQuery) ||
        cat.description.toLowerCase().includes(trimmedQuery) ||
        cat.keywords.some((kw) => kw.includes(trimmedQuery)),
    )
    : [];

  const activeMeta =
    categories.find((cat) => cat.id === activeCategory) ?? categories[0];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 p-4 sm:p-6 md:p-8">
      {/* Native Settings Header */}
      <header className="flex flex-col gap-4 border-b border-border/60 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <span className="text-[11px] font-secondary font-semibold uppercase tracking-[0.14em] text-primary">
            Workspace Preferences
          </span>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Settings
          </h1>
          <p className="text-xs text-muted-foreground font-secondary sm:text-sm">
            Manage appearance, notification channels, connected SSO, passkeys, and localization.
          </p>
        </div>

        <SettingsSearchBar
          query={searchQuery}
          onChange={setSearchQuery}
          onClear={() => {
            setSearchQuery("");
          }}
        />
      </header>

      {trimmedQuery ? (
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Showing {matchingCategories.length}{" "}
              {matchingCategories.length === 1 ? "category" : "categories"} matching{" "}
              <span className="font-semibold text-foreground">&ldquo;{searchQuery.trim()}&rdquo;</span>
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
              }}
              className="text-xs font-medium text-primary hover:underline"
            >
              Reset filter
            </button>
          </div>

          {matchingCategories.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-card/50 px-6 py-14 text-center">
              <Search className="size-6 text-muted-foreground/60" />
              <h2 className="mt-3 font-heading text-lg font-bold text-foreground">
                No matching settings found
              </h2>
              <p className="mt-1 text-sm text-muted-foreground font-secondary">
                Try searching for Theme, Article Alerts, Push Device, Passkeys, Google, or Timezone.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {matchingCategories.map((cat) => (
                <div key={cat.id} className="space-y-4">
                  <div className="border-b border-border/50 pb-2">
                    <h2 className="font-secondary text-base font-semibold text-foreground">
                      {cat.label}
                    </h2>
                    <p className="text-xs text-muted-foreground">{cat.description}</p>
                  </div>
                  <div className="space-y-6">{getSlotForCategory(cat.id, slots)}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
          <SettingsCategoryNav
            categories={categories}
            activeId={activeCategory}
            onSelect={setActiveCategory}
          />

          <main className="min-w-0 flex-1 space-y-6">
            <div className="space-y-0.5">
              <h2 className="font-secondary text-lg font-medium text-foreground">
                {activeMeta.label}
              </h2>
              <p className="text-xs font-secondary text-muted-foreground">{activeMeta.description}</p>
            </div>

            <div className="space-y-6">{getSlotForCategory(activeCategory, slots)}</div>
          </main>
        </div>
      )}
    </div>
  );
}

