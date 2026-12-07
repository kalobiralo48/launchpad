"use client";

import { LaptopIcon, Loader2Icon, SmartphoneIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useOptimistic, useState, useTransition } from "react";

import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/ui/card";

import { revokeSessionAction } from "../services/session-actions";
import type { ActiveSessionItem } from "../types/profile";

interface ProfileSessionsSectionProps {
  sessions: ActiveSessionItem[];
  hideHeader?: boolean;
}

function SessionRow({
  session,
  isRevoking,
  onRevoke,
}: {
  session: ActiveSessionItem;
  isRevoking: boolean;
  onRevoke: (id: string) => void;
}): React.JSX.Element {
  const Icon = session.isMobile ? SmartphoneIcon : LaptopIcon;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-muted/25 transition-colors">
      <div className="flex items-start gap-3">
        <div className="flex size-9 items-center justify-center rounded-xl border border-border/60 bg-muted/50 text-foreground shrink-0 mt-0.5">
          <Icon className="size-4" />
        </div>
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-foreground">
              {session.browser || "Unknown Browser"} on {session.os || "Device"}
            </span>
            {session.isCurrent ? (
              <Badge variant="outline" className="border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-medium px-1.5 py-0">
                Current Device
              </Badge>
            ) : null}
          </div>
          <div className="text-[11px] font-mono text-muted-foreground/80 space-y-0.5">
            <div>IP: {session.ipAddress ?? "127.0.0.1"}</div>
            <div>Location: {session.ipAddress?.startsWith("127.") || session.ipAddress === "::1" ? "Localhost" : "Verified Network"}</div>
            <div>OS: {session.os}</div>
          </div>
        </div>
      </div>

      {!session.isCurrent ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => { onRevoke(session.id); }}
          disabled={isRevoking}
          className="h-7 rounded-full text-xs font-medium self-end sm:self-center text-muted-foreground hover:text-destructive hover:border-destructive/40"
        >
          {isRevoking ? <Loader2Icon className="size-3 animate-spin" /> : "Revoke"}
        </Button>
      ) : null}
    </div>
  );
}

export function ProfileSessionsSection({
  sessions,
  hideHeader = false,
}: ProfileSessionsSectionProps): React.JSX.Element {
  const router = useRouter();
  const [sessionList, removeOptimisticSession] = useOptimistic(
    sessions,
    (state, revokedId: string) => state.filter((s) => s.id !== revokedId),
  );
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function handleRevoke(id: string): void {
    setErrorMsg(null);
    setRevokingId(id);

    startTransition(async () => {
      try {
        removeOptimisticSession(id);
        const res = await revokeSessionAction({ sessionId: id });
        if (!res.success) {
          setErrorMsg(res.error);
          return;
        }
        router.refresh();
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : "Failed to revoke session");
      } finally {
        setRevokingId(null);
      }
    });
  }

  const content = (
    <div className="space-y-3">
      {errorMsg ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
          {errorMsg}
        </div>
      ) : null}
      <div className="overflow-hidden rounded-2xl border border-border/60 bg-card divide-y divide-border/50 shadow-xs">
        {sessionList.map((s) => (
          <SessionRow
            key={s.id}
            session={s}
            isRevoking={revokingId === s.id}
            onRevoke={handleRevoke}
          />
        ))}
      </div>
    </div>
  );

  if (hideHeader) {
    return content;
  }

  return (
    <Card className="rounded-2xl border-border/70 bg-card shadow-xs overflow-hidden">
      <CardHeader className="pb-3 pt-5 px-5">
        <CardTitle className="text-sm font-semibold tracking-tight text-foreground">
          Active Sessions
        </CardTitle>
      </CardHeader>
      <CardContent className="p-5 pt-0">
        {content}
      </CardContent>
    </Card>
  );
}
