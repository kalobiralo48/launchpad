"use client";

import { Fingerprint, Key, Loader2, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useOptimistic, useState, useTransition, type JSX } from "react";

import { authClient } from "@/features/auth/client";
import { Button } from "@/shared/components/ui/button";

import { deletePasskeyAction } from "../services/settings-actions";
import type { UserPasskeyItem } from "../types/settings";

interface SettingsPasskeysSectionProps {
  passkeys: UserPasskeyItem[];
}

function PasskeyRow({
  passkeyItem,
  isDeleting,
  onDelete,
}: {
  passkeyItem: UserPasskeyItem;
  isDeleting: boolean;
  onDelete: (id: string) => void;
}): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/25">
      <div className="flex items-center gap-3.5">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-muted/50 text-foreground">
          <Key className="size-4" />
        </div>
        <div className="space-y-0.5">
          <span className="text-xs font-semibold text-foreground sm:text-sm">
            {passkeyItem.name ?? "FIDO2 / WebAuthn Key"}
          </span>
          <p className="text-xs text-muted-foreground">
            {passkeyItem.deviceType} • Registered{" "}
            {passkeyItem.createdAt ? new Date(passkeyItem.createdAt).toLocaleDateString() : "Recently"}
          </p>
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => { onDelete(passkeyItem.id); }}
        disabled={isDeleting}
        className="gap-1.5 rounded-full px-3 text-xs text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
      >
        {isDeleting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Trash2 className="h-3.5 w-3.5" />
        )}
        Remove
      </Button>
    </div>
  );
}

export function SettingsPasskeysSection({ passkeys }: SettingsPasskeysSectionProps): JSX.Element {
  const router = useRouter();
  const [passkeyList, removeOptimisticPasskey] = useOptimistic(
    passkeys,
    (state: UserPasskeyItem[], deletedId: string) =>
      state.filter((p) => p.id !== deletedId),
  );
  const [isRegistering, setIsRegistering] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  async function handleAddPasskey(): Promise<void> {
    setError(null);
    setIsRegistering(true);

    try {
      const res = await authClient.passkey.addPasskey({
        name: "Security Key / Biometric",
      });

      if (res.error) {
        setError(res.error.message ?? "Failed to register passkey.");
      } else {
        router.refresh();
      }
    } catch {
      setError("Passkey registration was cancelled or unsupported on this device.");
    } finally {
      setIsRegistering(false);
    }
  }

  function handleDelete(id: string): void {
    setError(null);
    setDeletingId(id);

    startTransition(async () => {
      try {
        removeOptimisticPasskey(id);
        const res = await deletePasskeyAction({ passkeyId: id });
        if (!res.success) {
          setError(res.error);
          return;
        }
        router.refresh();
      } catch {
        setError("Failed to delete passkey.");
      } finally {
        setDeletingId(null);
      }
    });
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-3 px-0.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="font-secondary space-y-0.5">
          <h3 className="flex items-center gap-2 font-medium text-foreground">
            <Fingerprint className="size-4 text-primary" />
            <span>Passkeys & Biometrics</span>
          </h3>
          <p className="text-xs text-muted-foreground">
            Sign in with Windows Hello, Touch ID, Face ID, or a hardware FIDO2 key.
          </p>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => { void handleAddPasskey(); }}
          disabled={isRegistering}
          className="gap-1.5 self-start rounded-full px-4 text-xs sm:self-auto"
        >
          {isRegistering ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Plus className="size-3.5" />
          )}
          Register New Passkey
        </Button>
      </div>

      {error ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {error}
        </div>
      ) : null}

      {passkeyList.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border/70 bg-card/50 p-8 text-center text-xs text-muted-foreground">
          No passkeys configured yet. Click &ldquo;Register New Passkey&rdquo; above to add biometric authentication.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border/60 bg-card divide-y divide-border/50 shadow-xs">
          {passkeyList.map((p) => (
            <PasskeyRow
              key={p.id}
              passkeyItem={p}
              isDeleting={deletingId === p.id}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}
