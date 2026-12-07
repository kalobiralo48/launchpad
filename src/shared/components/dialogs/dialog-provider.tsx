"use client";

import React, {
  createElement,
  useCallback,
  useMemo,
  useState,
  type ComponentType,
  type JSX,
  type ReactNode,
} from "react";

import { useBodyScrollLock } from "@/shared/hooks/use-body-scroll-lock";
import { DialogContext } from "@/shared/hooks/use-dialog";
import { useKeyboardShortcut } from "@/shared/hooks/use-keyboard-shortcut";
import type {
  ConfirmOptions,
  DialogContextType,
  DialogInstance,
  DialogOptions,
} from "@/shared/types/dialog";

import { ConfirmationDialog } from "./confirmation-dialog";
import { DialogItem } from "./dialog-item";

export interface DialogProviderProps {
  children: ReactNode;
}

export function DialogProvider({ children }: DialogProviderProps): JSX.Element {
  const [dialogs, setDialogs] = useState<DialogInstance[]>([]);

  const closeDialog = useCallback((id?: string): void => {
    setDialogs((prev) => {
      if (prev.length === 0) {
        return prev;
      }

      const target = id ? prev.find((d) => d.id === id) : prev[prev.length - 1];
      if (!target) {
        return prev;
      }

      target.options?.onClose?.();
      target.options?.onDismiss?.();
      return prev.filter((d) => d.id !== target.id);
    });
  }, []);

  const closeAllDialogs = useCallback((): void => {
    setDialogs((prev) => {
      for (const dialog of prev) {
        dialog.options?.onClose?.();
        dialog.options?.onDismiss?.();
      }
      return [];
    });
  }, []);

  const openDialog = useCallback(
    <P extends object>(
      Component: ComponentType<P>,
      props: P,
      options?: DialogOptions,
    ): string => {
      const id = `dialog_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

      const newInstance: DialogInstance = {
        id,
        options,
        render: (onClose) => createElement(Component, { ...props, onClose }),
      };

      setDialogs((prev) => [...prev, newInstance]);
      return id;
    },
    [],
  );

  const isDialogOpen = useCallback(
    (id: string): boolean => {
      return dialogs.some((d) => d.id === id);
    },
    [dialogs],
  );

  const confirm = useCallback(
    async <T = void>(options: ConfirmOptions<T>): Promise<boolean> => {
      return new Promise<boolean>((resolve) => {
        let dialogId = "";

        const handleResolve = (confirmed: boolean): void => {
          resolve(confirmed);
        };

        const handleClose = (): void => {
          closeDialog(dialogId);
        };

        dialogId = openDialog(
          ConfirmationDialog,
          {
            options,
            onClose: handleClose,
            onResolve: handleResolve,
          },
          {
            size: options.size ?? "sm",
            preventDismiss: false,
            onDismiss: () => {
              resolve(false);
            },
          },
        );
      });
    },
    [closeDialog, openDialog],
  );

  const closeTopDialog = useCallback((): void => {
    if (dialogs.length === 0) {
      return;
    }
    const topDialog = dialogs[dialogs.length - 1];
    if (!topDialog.options?.preventDismiss) {
      closeDialog(topDialog.id);
    }
  }, [closeDialog, dialogs]);

  useKeyboardShortcut("Escape", closeTopDialog, {
    enabled: dialogs.length > 0,
    ignoreInputs: false,
  });

  useBodyScrollLock(dialogs.length > 0);

  const contextValue = useMemo<DialogContextType>(
    () => ({
      openDialog,
      closeDialog,
      closeAllDialogs,
      confirm,
      activeDialogs: dialogs,
      isDialogOpen,
    }),
    [openDialog, closeDialog, closeAllDialogs, confirm, dialogs, isDialogOpen],
  );

  return (
    <DialogContext.Provider value={contextValue}>
      {children}
      {dialogs.map((dialog, index) => (
        <DialogItem
          key={dialog.id}
          dialog={dialog}
          index={index}
          onClose={closeDialog}
        />
      ))}
    </DialogContext.Provider>
  );
}
