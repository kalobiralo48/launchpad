"use client";

import { Check, Globe2 } from "lucide-react";
import { useState, type JSX, type SyntheticEvent } from "react";

import { Button } from "@/shared/components/ui/button";
import { Label } from "@/shared/components/ui/label";
import { useLocalStorageValue } from "@/shared/hooks/use-local-storage-state";

import type { RegionalPreferences } from "../types/settings";

const INITIAL_REGIONAL: RegionalPreferences = {
  timezone: "UTC",
  dateFormat: "MM/DD/YYYY",
  language: "en",
};

function isObject(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null;
}

function parseRegional(raw: string | null): RegionalPreferences {
  if (!raw) {
    return INITIAL_REGIONAL;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isObject(parsed)) {
      return {
        timezone: typeof parsed.timezone === "string" ? parsed.timezone : "UTC",
        dateFormat: typeof parsed.dateFormat === "string" ? parsed.dateFormat : "MM/DD/YYYY",
        language: typeof parsed.language === "string" ? parsed.language : "en",
      };
    }
  } catch {
    return INITIAL_REGIONAL;
  }
  return INITIAL_REGIONAL;
}

function serializeRegional(prefs: RegionalPreferences): string {
  return JSON.stringify(prefs);
}

function RegionalSelectRow({
  id,
  label,
  description,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
}): JSX.Element {
  return (
    <div className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="space-y-0.5">
        <Label htmlFor={id} className="text-xs font-semibold text-foreground sm:text-sm">
          {label}
        </Label>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <select
        id={id}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
        }}
        className="h-9.5 w-full rounded-xl border border-input bg-background px-3 text-xs text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15 sm:w-64"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function SettingsRegionalSection(): JSX.Element {
  const [storedPrefs, setStoredPrefs] = useLocalStorageValue<RegionalPreferences>(
    "regional_prefs",
    INITIAL_REGIONAL,
    parseRegional,
    serializeRegional,
  );
  const [draftPrefs, setDraftPrefs] = useState<RegionalPreferences | null>(null);
  const [savedMessage, setSavedMessage] = useState(false);

  const prefs = draftPrefs ?? storedPrefs;

  function handleSave(e: SyntheticEvent): void {
    e.preventDefault();
    setStoredPrefs(prefs);
    setDraftPrefs(null);
    setSavedMessage(true);
    setTimeout(() => {
      setSavedMessage(false);
    }, 2000);
  }

  return (
    <section className="space-y-3">
      <div className="font-secondary space-y-0.5 px-0.5">
        <h3 className="flex items-center gap-2 font-medium text-foreground">
          <Globe2 className="size-4 text-primary" />
          <span>Localization & Format</span>
        </h3>
        <p className="text-xs text-muted-foreground">
          Configure time zone display, date formatting, and regional language.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="overflow-hidden rounded-2xl border border-border/60 bg-card divide-y divide-border/50 shadow-xs"
      >
        <RegionalSelectRow
          id="pref-timezone"
          label="Timezone"
          description="Used for timestamps, scheduled posts, and activity logs."
          value={prefs.timezone}
          onChange={(timezone) => {
            setDraftPrefs({ ...prefs, timezone });
          }}
          options={[
            { value: "UTC", label: "UTC (Coordinated Universal Time)" },
            { value: "America/New_York", label: "Eastern Time (US & Canada)" },
            { value: "America/Los_Angeles", label: "Pacific Time (US & Canada)" },
            { value: "Europe/London", label: "London (GMT / BST)" },
            { value: "Europe/Paris", label: "Paris, Berlin (CET / CEST)" },
            { value: "Asia/Kathmandu", label: "Kathmandu (UTC+05:45)" },
            { value: "Asia/Tokyo", label: "Tokyo, Seoul (JST)" },
          ]}
        />

        <RegionalSelectRow
          id="pref-date-format"
          label="Date Format"
          description="Controls how calendar dates appear across tables and cards."
          value={prefs.dateFormat}
          onChange={(dateFormat) => {
            setDraftPrefs({ ...prefs, dateFormat });
          }}
          options={[
            { value: "MM/DD/YYYY", label: "MM/DD/YYYY (12/31/2026)" },
            { value: "DD/MM/YYYY", label: "DD/MM/YYYY (31/12/2026)" },
            { value: "YYYY-MM-DD", label: "YYYY-MM-DD (2026-12-31)" },
          ]}
        />

        <RegionalSelectRow
          id="pref-language"
          label="Display Language"
          description="Preferred language for workspace controls and menus."
          value={prefs.language}
          onChange={(language) => {
            setDraftPrefs({ ...prefs, language });
          }}
          options={[
            { value: "en", label: "English (US)" },
            { value: "es", label: "Español" },
            { value: "fr", label: "Français" },
            { value: "de", label: "Deutsch" },
          ]}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 bg-muted/20 px-5 py-3.5">
          {savedMessage ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <Check className="size-3.5" />
              Preferences saved
            </span>
          ) : (
            <span className="text-[11px] text-muted-foreground">
              Stored locally in your browser preferences.
            </span>
          )}

          <Button
            type="submit"
            size="sm"
            className="rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Save Preferences
          </Button>
        </div>
      </form>
    </section>
  );
}
