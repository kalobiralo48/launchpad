import { z } from "zod";

export interface Env {
  NODE_ENV: "development" | "test" | "production";
  DATABASE_URL: string;
  PORT: number;
  BETTER_AUTH_SECRET: string;
  BETTER_AUTH_URL: string;
  PASSKEY_RP_ID?: string;
  PASSKEY_RP_NAME: string;
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  EMAIL_FROM: string;
  NEXT_PUBLIC_APP_URL?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  VAPID_PUBLIC_KEY?: string;
  VAPID_PRIVATE_KEY?: string;
  VAPID_SUBJECT?: string;
  ADMIN_EMAILS?: string;
  NEXT_PUBLIC_VAPID_PUBLIC_KEY?: string;
  NEXT_PUBLIC_PWA_ENABLED?: string;
}

type NodeEnv = "development" | "test" | "production";

const serverSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  PORT: z.coerce.number().default(3000),

  // Better Auth
  BETTER_AUTH_SECRET: z
    .string()
    .min(1)
    .default("dev-better-auth-secret-key-minimum-32-chars-long"),
  BETTER_AUTH_URL: z.url().default("http://localhost:3000"),

  // Passkey
  PASSKEY_RP_ID: z.string().optional(),
  PASSKEY_RP_NAME: z.string().default("Starter Kit"),

  // SMTP Email (Google SMTP)
  SMTP_HOST: z.string().default("smtp.gmail.com"),
  SMTP_PORT: z.coerce.number().default(465),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  EMAIL_FROM: z.string().default("noreply@starterkit.local"),

  // OAuth Providers (Google & GitHub)
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),

  // VAPID Web Push & Admin
  VAPID_PUBLIC_KEY: z.string().optional(),
  VAPID_PRIVATE_KEY: z.string().optional(),
  VAPID_SUBJECT: z.string().default("mailto:admin@starterkit.local"),
  ADMIN_EMAILS: z.string().optional(),
});

const clientSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.url().optional(),
  NEXT_PUBLIC_VAPID_PUBLIC_KEY: z.string().optional(),
  NEXT_PUBLIC_PWA_ENABLED: z.string().optional(),
});

const isServer = typeof window === "undefined";

const getNodeEnv = (): NodeEnv => {
  if (process.env.NODE_ENV === "production") {
    return "production";
  }
  if (process.env.NODE_ENV === "test") {
    return "test";
  }
  return "development";
};

const createEnv = (): Env => {
  if (isServer) {
    const combinedSchema = serverSchema.extend(clientSchema.shape);
    const result = combinedSchema.safeParse(process.env);

    if (!result.success) {
      console.error(
        "❌ Invalid server environment variables:",
        z.treeifyError(result.error),
      );
      throw new Error("Invalid server environment variables");
    }

    return {
      NODE_ENV: result.data.NODE_ENV,
      DATABASE_URL: result.data.DATABASE_URL,
      PORT: result.data.PORT,
      BETTER_AUTH_SECRET: result.data.BETTER_AUTH_SECRET,
      BETTER_AUTH_URL: result.data.BETTER_AUTH_URL,
      PASSKEY_RP_ID: result.data.PASSKEY_RP_ID,
      PASSKEY_RP_NAME: result.data.PASSKEY_RP_NAME,
      SMTP_HOST: result.data.SMTP_HOST,
      SMTP_PORT: result.data.SMTP_PORT,
      SMTP_USER: result.data.SMTP_USER,
      SMTP_PASS: result.data.SMTP_PASS,
      EMAIL_FROM: result.data.EMAIL_FROM,
      NEXT_PUBLIC_APP_URL: result.data.NEXT_PUBLIC_APP_URL,
      GOOGLE_CLIENT_ID: result.data.GOOGLE_CLIENT_ID,
      GOOGLE_CLIENT_SECRET: result.data.GOOGLE_CLIENT_SECRET,
      GITHUB_CLIENT_ID: result.data.GITHUB_CLIENT_ID,
      GITHUB_CLIENT_SECRET: result.data.GITHUB_CLIENT_SECRET,
      VAPID_PUBLIC_KEY: result.data.VAPID_PUBLIC_KEY,
      VAPID_PRIVATE_KEY: result.data.VAPID_PRIVATE_KEY,
      VAPID_SUBJECT: result.data.VAPID_SUBJECT,
      ADMIN_EMAILS: result.data.ADMIN_EMAILS,
      NEXT_PUBLIC_VAPID_PUBLIC_KEY: result.data.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      NEXT_PUBLIC_PWA_ENABLED: result.data.NEXT_PUBLIC_PWA_ENABLED,
    };
  }

  const result = clientSchema.safeParse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_VAPID_PUBLIC_KEY: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
    NEXT_PUBLIC_PWA_ENABLED: process.env.NEXT_PUBLIC_PWA_ENABLED,
  });

  if (!result.success) {
    console.error(
      "❌ Invalid client environment variables:",
      z.treeifyError(result.error),
    );
    throw new Error("Invalid client environment variables");
  }

  return {
    ...result.data,
    NODE_ENV: getNodeEnv(),
    DATABASE_URL: "",
    PORT: 3000,
    BETTER_AUTH_SECRET: "",
    BETTER_AUTH_URL: "http://localhost:3000",
    PASSKEY_RP_ID: undefined,
    PASSKEY_RP_NAME: "Starter Kit",
    SMTP_HOST: "smtp.gmail.com",
    SMTP_PORT: 465,
    SMTP_USER: undefined,
    SMTP_PASS: undefined,
    EMAIL_FROM: "noreply@starterkit.local",
  };
};

export const env: Env = createEnv();
