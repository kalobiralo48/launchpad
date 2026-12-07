import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(50, "Name must be under 50 characters"),
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(/^[a-zA-Z0-9_-]+$/, "Only letters, numbers, hyphens, and underscores are allowed"),
  image: z.url("Must be a valid URL").or(z.literal("")).nullable().optional(),
  bannerImage: z.url("Must be a valid URL").or(z.literal("")).nullable().optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export interface ActiveSessionItem {
  id: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
  expiresAt: Date;
  isCurrent: boolean;
  browser: string;
  os: string;
  isMobile: boolean;
}

export type OAuthProviderId = "google" | "github" | "vercel";

export interface ConnectedAccountItem {
  providerId: OAuthProviderId;
  name: string;
  isConnected: boolean;
}
