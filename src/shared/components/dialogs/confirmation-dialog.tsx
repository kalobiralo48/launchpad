"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Loader2Icon } from "lucide-react";
import React, { useCallback, useState, type JSX } from "react";

import { Button } from "@/shared/components/ui/button";
import type { ConfirmOptions } from "@/shared/types/dialog";

export interface ConfirmationDialogProps {
  options: ConfirmOptions<unknown>;
  onClose: () => void;
  onResolve: (confirmed: boolean) => void;
}

export function ConfirmationDialog({
  options,
  onClose,
  onResolve,
}: ConfirmationDialogProps): JSX.Element {
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleCancel = useCallback((): void => {
    if (isPending) {
      return;
    }
    onClose();
    onResolve(false);
  }, [isPending, onClose, onResolve]);

  const handleConfirm = useCallback(async (): Promise<void> => {
    if (isPending) {
      return;
    }

    setErrorMessage(null);

    if (options.optimisticUpdate) {
      try {
        options.optimisticUpdate();
      } catch (err) {
        console.error("[ConfirmationDialog] Error in optimisticUpdate:", err);
      }
    }

    if (options.optimisticDismiss) {
      onClose();
      onResolve(true);

      if (options.onConfirm) {
        try {
          await options.onConfirm();
        } catch (err) {
          options.rollback?.(err);
          options.onError?.(err);
        }
      }
      return;
    }

    if (!options.onConfirm) {
      onClose();
      onResolve(true);
      return;
    }

    setIsPending(true);
    try {
      await options.onConfirm();
      setIsPending(false);
      onClose();
      onResolve(true);
    } catch (err) {
      setIsPending(false);
      options.rollback?.(err);
      options.onError?.(err);
      setErrorMessage(
        err instanceof Error ? err.message : "An unexpected error occurred.",
      );
    }
  }, [isPending, onClose, onResolve, options]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <DialogPrimitive.Title className="text-lg font-semibold leading-none tracking-tight text-foreground">
          {options.title}
        </DialogPrimitive.Title>
        {options.description ? (
          <DialogPrimitive.Description className="text-sm text-muted-foreground">
            {options.description}
          </DialogPrimitive.Description>
        ) : null}
      </div>

      {errorMessage ? (
        <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
          {errorMessage}
        </div>
      ) : null}

      <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={handleCancel}
          className="rounded-full px-5"
        >
          {options.cancelText ?? "Cancel"}
        </Button>
        <Button
          type="button"
          variant={options.variant ?? "default"}
          disabled={isPending}
          onClick={handleConfirm}
          className="rounded-full px-5"
        >
          {isPending ? (
            <>
              <Loader2Icon className="size-4 animate-spin" />
              <span>Processing...</span>
            </>
          ) : (
            (options.confirmText ?? "Confirm")
          )}
        </Button>
      </div>
    </div>
  );
}
