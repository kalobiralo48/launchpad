"use client";

import { createContext, useContext } from "react";

import type { DialogContextType } from "@/shared/types/dialog";

export const DialogContext = createContext<DialogContextType | null>(null);

export function useDialog(): DialogContextType {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error("useDialog must be used within a DialogProvider");
  }
  return context;
}
