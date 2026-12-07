import type { ComponentType, ReactNode } from "react";

export type DialogSize = "sm" | "default" | "lg" | "xl" | "full";

export interface DialogOptions {
  size?: DialogSize;
  preventDismiss?: boolean;
  onClose?: () => void;
  onDismiss?: () => void;
  className?: string;
}

export interface ConfirmOptions<T = void> {
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "destructive";
  onConfirm?: () => Promise<T> | T;
  optimisticUpdate?: () => void;
  rollback?: (error: unknown) => void;
  onError?: (error: unknown) => void;
  optimisticDismiss?: boolean;
  size?: DialogSize;
}

export interface DialogInstance {
  id: string;
  options?: DialogOptions;
  render: (onClose: () => void) => ReactNode;
}

export interface DialogContextType {
  openDialog: <P extends object>(
    Component: ComponentType<P>,
    props: P,
    options?: DialogOptions,
  ) => string;
  closeDialog: (id?: string) => void;
  closeAllDialogs: () => void;
  confirm: <T = void>(options: ConfirmOptions<T>) => Promise<boolean>;
  activeDialogs: DialogInstance[];
  isDialogOpen: (id: string) => boolean;
}
