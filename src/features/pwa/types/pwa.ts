import { z } from "zod";

export const pushSubscriptionSchema = z.object({
  endpoint: z.url("Valid push endpoint required"),
  p256dh: z.string().min(1, "p256dh key required"),
  auth: z.string().min(1, "auth secret required"),
  userAgent: z.string().optional(),
});

export type PushSubscriptionInput = z.infer<typeof pushSubscriptionSchema>;

export const sendPushSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(100),
  body: z.string().trim().min(1, "Message is required").max(500),
  url: z.string().trim().optional(),
  icon: z.string().trim().optional(),
});

export type SendPushInput = z.infer<typeof sendPushSchema>;

export interface PushNotificationPayload {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  url?: string;
  timestamp?: number;
}
