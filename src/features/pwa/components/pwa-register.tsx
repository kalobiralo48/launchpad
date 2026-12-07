"use client";

import { useEffect, type JSX } from "react";

import { pwaConfig } from "../config/pwa";

export function PwaRegister(): JSX.Element | null {
  useEffect(() => {
    if (!pwaConfig.enabled) {
      return;
    }

    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .register(pwaConfig.swPath, {
          scope: pwaConfig.scope,
          updateViaCache: "none",
        })
        .catch(() => {
          // Service worker registration silently handled in unsupported environments
        });
    }
  }, []);

  return null;
}
