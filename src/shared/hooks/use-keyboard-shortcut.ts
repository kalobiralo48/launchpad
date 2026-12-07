"use client";

import { useEffect, useMemo, useRef } from "react";

import type {
  KeyboardShortcutCombination,
  KeyboardShortcutHandler,
  KeyboardShortcutOptions,
} from "@/shared/types/keyboard";

function isInputElement(element: Element | null): boolean {
  if (!element) {
    return false;
  }
  const tagName = element.tagName.toLowerCase();
  return (
    tagName === "input" ||
    tagName === "textarea" ||
    tagName === "select" ||
    element.hasAttribute("contenteditable") ||
    element.getAttribute("role") === "textbox"
  );
}

function isMacPlatform(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  return /mac|iphone|ipad|ipod/i.test(navigator.userAgent);
}

interface ParsedShortcut {
  key: string;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
  mod: boolean;
}

function parseShortcut(shortcut: string): ParsedShortcut {
  if (!shortcut || typeof shortcut !== "string") {
    return { key: "", ctrl: false, meta: false, alt: false, shift: false, mod: false };
  }

  const parts = shortcut
    .toLowerCase()
    .split("+")
    .map((p) => p.trim())
    .filter(Boolean);

  let key = "";
  let ctrl = false;
  let meta = false;
  let alt = false;
  let shift = false;
  let mod = false;

  for (const part of parts) {
    if (part === "ctrl" || part === "control") {
      ctrl = true;
    } else if (part === "meta" || part === "cmd" || part === "command") {
      meta = true;
    } else if (part === "alt" || part === "option") {
      alt = true;
    } else if (part === "shift") {
      shift = true;
    } else if (part === "mod") {
      mod = true;
    } else {
      key = part;
    }
  }

  return { key, ctrl, meta, alt, shift, mod };
}

function matchesShortcut(
  event: KeyboardEvent,
  parsed: ParsedShortcut,
  isMac: boolean,
): boolean {
  if (!event.key) {
    return false;
  }

  const eventKey = event.key.toLowerCase();
  const targetKey = parsed.key === "esc" ? "escape" : parsed.key;

  if (targetKey && eventKey !== targetKey) {
    return false;
  }

  const expectedCtrl = parsed.mod ? !isMac : parsed.ctrl;
  const expectedMeta = parsed.mod ? isMac : parsed.meta;

  if (event.ctrlKey !== expectedCtrl) {
    return false;
  }
  if (event.metaKey !== expectedMeta) {
    return false;
  }
  if (event.altKey !== parsed.alt) {
    return false;
  }
  if (event.shiftKey !== parsed.shift) {
    return false;
  }

  return true;
}

export function useKeyboardShortcut(
  shortcuts: KeyboardShortcutCombination,
  handler: KeyboardShortcutHandler,
  options: KeyboardShortcutOptions = {},
): void {
  const {
    enabled = true,
    ignoreInputs = true,
    preventDefault = false,
    stopPropagation = false,
    eventType = "keydown",
  } = options;

  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  const shortcutsKey = Array.isArray(shortcuts)
    ? shortcuts.filter(Boolean).join("|")
    : shortcuts || "";

  const parsedShortcuts = useMemo(() => {
    return shortcutsKey
      .split("|")
      .filter(Boolean)
      .map(parseShortcut);
  }, [shortcutsKey]);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      return undefined;
    }

    const isMac = isMacPlatform();

    const handleKeyboardEvent = (event: KeyboardEvent): void => {
      if (ignoreInputs && isInputElement(document.activeElement)) {
        return;
      }

      const isMatch = parsedShortcuts.some((shortcut) =>
        matchesShortcut(event, shortcut, isMac),
      );

      if (isMatch) {
        if (preventDefault) {
          event.preventDefault();
        }
        if (stopPropagation) {
          event.stopPropagation();
        }
        handlerRef.current(event);
      }
    };

    window.addEventListener(eventType, handleKeyboardEvent);
    return () => {
      window.removeEventListener(eventType, handleKeyboardEvent);
    };
  }, [
    enabled,
    eventType,
    ignoreInputs,
    parsedShortcuts,
    preventDefault,
    stopPropagation,
  ]);
}
