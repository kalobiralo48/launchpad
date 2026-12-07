"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const noopSubscribe = (): (() => void) => () => {};

export function useIsClient(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function useLocalStorageValue<T>(
  key: string,
  defaultValue: T,
  parse: (raw: string | null) => T,
  serialize: (val: T) => string,
): [T, (next: T) => void] {
  const subscribe = useCallback(
    (onStoreChange: () => void): (() => void) => {
      if (typeof window === "undefined") {
        return () => {};
      }
      const handleStorage = (event: Event): void => {
        if (event instanceof StorageEvent && event.key && event.key !== key) {
          return;
        }
        onStoreChange();
      };
      window.addEventListener("storage", handleStorage);
      window.addEventListener(`local-storage:${key}`, handleStorage);
      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener(`local-storage:${key}`, handleStorage);
      };
    },
    [key],
  );

  const rawValue = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );

  const value = useMemo(
    () => (rawValue === null ? defaultValue : parse(rawValue)),
    [rawValue, defaultValue, parse],
  );

  const setValue = useCallback(
    (next: T): void => {
      try {
        localStorage.setItem(key, serialize(next));
        window.dispatchEvent(new Event(`local-storage:${key}`));
      } catch {
        // Ignore storage quota or private browsing errors
      }
    },
    [key, serialize],
  );

  return [value, setValue];
}
