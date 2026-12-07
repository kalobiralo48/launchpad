"use client";

import { CheckCircle2, Loader2, Megaphone, Send, Sparkles } from "lucide-react";
import { useState, type JSX } from "react";

import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";

import { broadcastPushAction, sendTestPushAction } from "../services/pwa-actions";

export function SettingsAdminPushSection(): JSX.Element {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [url, setUrl] = useState("/dashboard");
  const [icon] = useState("/favicon.ico");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSend(mode: "test" | "broadcast"): Promise<void> {
    if (!title || !body) {
      setMessage({ type: "error", text: "Title and message body are required." });
      return;
    }

    setMessage(null);
    setIsLoading(true);

    try {
      const action = mode === "test" ? sendTestPushAction : broadcastPushAction;
      const res = await action({ title, body, url: url || undefined, icon });

      if (!res.success) {
        setMessage({ type: "error", text: res.error });
      } else {
        const count = res.data.sentCount;
        setMessage({
          type: "success",
          text: mode === "test" ? `Test delivered to ${count} device(s)!` : `Broadcast sent to ${count} subscriber(s)!`,
        });
      }
    } catch {
      setMessage({ type: "error", text: "Failed to dispatch notification." });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="rounded-2xl border-primary/30 bg-primary/[0.03] shadow-xs">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CardTitle className="font-secondary text-lg font-semibold flex items-center gap-2">
                <Megaphone className="h-5 w-5 text-primary" />
                Push Notification Broadcast (Admin)
              </CardTitle>
              <Badge className="bg-primary text-primary-foreground text-[10px] px-1.5 py-0">Admin Tool</Badge>
            </div>
            <CardDescription>Compose and dispatch instant push notifications to active subscribers.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {message && (
          <div className={`rounded-lg p-3 text-sm flex items-center gap-2 ${message.type === "success" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "bg-destructive/10 text-destructive"}`}>
            {message.type === "success" ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : null}
            <span>{message.text}</span>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="push-title">Title</Label>
            <Input id="push-title" value={title} onChange={(e) => { setTitle(e.target.value); }} placeholder="e.g. New Feature!" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="push-url">Target URL</Label>
            <Input id="push-url" value={url} onChange={(e) => { setUrl(e.target.value); }} placeholder="/dashboard" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="push-body">Message</Label>
          <Input id="push-body" value={body} onChange={(e) => { setBody(e.target.value); }} placeholder="Notification message..." required />
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={() => { void handleSend("test"); }} disabled={isLoading || !title || !body} className="gap-1.5 rounded-full px-4">
            {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Send Test to My Device
          </Button>
          <Button type="button" size="sm" onClick={() => { void handleSend("broadcast"); }} disabled={isLoading || !title || !body} className="gap-1.5 rounded-full bg-primary px-4 text-primary-foreground hover:bg-primary/90">
            {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Broadcast to All Subscribers
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
