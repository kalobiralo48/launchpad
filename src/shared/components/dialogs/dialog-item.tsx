"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn } from "cn";
import { XIcon } from "lucide-react";
import React, { type JSX } from "react";

import type { DialogInstance, DialogSize } from "@/shared/types/dialog";

const sizeClasses: Record<DialogSize, string> = {
  sm: "max-w-sm",
  default: "max-w-md sm:max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
  full: "max-w-[calc(100vw-2rem)] max-h-[calc(100vh-2rem)]",
};

export interface DialogItemProps {
  dialog: DialogInstance;
  index: number;
  onClose: (id: string) => void;
}

export function DialogItem({
  dialog,
  index,
  onClose,
}: DialogItemProps): JSX.Element {
  const size = dialog.options?.size ?? "default";
  const zIndexBase = 50 + index * 10;

  return (
    <DialogPrimitive.Root
      key={dialog.id}
      open
      onOpenChange={(open) => {
        if (!open && !dialog.options?.preventDismiss) {
          onClose(dialog.id);
        }
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop
          className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-150 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
          style={{ zIndex: zIndexBase }}
        />
        <DialogPrimitive.Popup
          className={cn(
            "fixed top-1/2 left-1/2 w-full -translate-x-1/2 -translate-y-1/2 rounded-xl bg-popover p-6 text-popover-foreground shadow-2xl ring-1 ring-foreground/10 outline-none transition-all duration-150 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            sizeClasses[size],
            dialog.options?.className,
          )}
          style={{ zIndex: zIndexBase + 1 }}
        >
          {!dialog.options?.preventDismiss ? (
            <button
              type="button"
              aria-label="Close dialog"
              onClick={() => {
                onClose(dialog.id);
              }}
              className="absolute top-4 right-4 rounded-md p-1 text-muted-foreground opacity-70 transition-opacity hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <XIcon className="size-4" />
            </button>
          ) : null}

          {dialog.render(() => {
            onClose(dialog.id);
          })}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
