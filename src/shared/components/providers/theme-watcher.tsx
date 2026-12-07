"use client";

import { useEffect } from "react";

import {
  applyThemeToDocument,
  parseThemePreference,
  THEME_STORAGE_KEY,
} from "@/shared/lib/theme";

export function ThemeWatcher(): null {
  useEffect(() => {
    let cleanupTheme = applyThemeToDocument(
      parseThemePreference(window.localStorage.getItem(THEME_STORAGE_KEY)),
    );

    const handleStorage = (event: StorageEvent): void => {
      if (event.key !== THEME_STORAGE_KEY) {
        return;
      }
      cleanupTheme();
      cleanupTheme = applyThemeToDocument(parseThemePreference(event.newValue));
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      cleanupTheme();
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return null;
}
