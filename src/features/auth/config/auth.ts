import { passkey } from "@better-auth/passkey";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { emailOTP, twoFactor, username } from "better-auth/plugins";

import {
  account,
  db,
  passkey as passkeyTable,
  session,
  twoFactor as twoFactorTable,
  user,
  verification,
} from "@/features/db";
import { sendOtpEmail, sendVerificationEmail } from "@/features/email";
import { env } from "@/shared/lib/env";

import { generateUsername } from "../utils/username";

const passkeyRpId =
  env.PASSKEY_RP_ID ?? new URL(env.BETTER_AUTH_URL).hostname;

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user,
      session,
      account,
      verification,
      twoFactor: twoFactorTable,
      passkey: passkeyTable,
    },
  }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  user: {
    additionalFields: {
      onboardingCompleted: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      bannerImage: {
        type: "string",
        required: false,
        input: false,
      },
      blogEmailSubscribed: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: env.GOOGLE_CLIENT_SECRET ?? "",
      enabled: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
    },
    github: {
      clientId: env.GITHUB_CLIENT_ID ?? "",
      clientSecret: env.GITHUB_CLIENT_SECRET ?? "",
      enabled: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
  },
  emailVerification: {
    sendOnSignUp: true,
    sendVerificationEmail: async ({ user: targetUser, url }) => {
      await sendVerificationEmail({
        to: targetUser.email,
        name: targetUser.name,
        verifyUrl: url,
      });
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (
          userData,
        ): Promise<
          { data: typeof userData & { username: string } } | undefined
        > => {
          await Promise.resolve();
          const existingUsername =
            "username" in userData && typeof userData.username === "string"
              ? userData.username
              : undefined;

          if (!existingUsername) {
            return {
              data: {
                ...userData,
                username: generateUsername(userData.email),
              },
            };
          }
          return undefined;
        },
      },
    },
  },
  plugins: [
    username({
      minUsernameLength: 3,
      maxUsernameLength: 30,
    }),
    twoFactor({
      issuer: env.PASSKEY_RP_NAME,
      allowPasswordless: true,
      otpOptions: {
        sendOTP: async ({ user: targetUser, otp }) => {
          await sendOtpEmail({
            to: targetUser.email,
            name: targetUser.name,
            otpCode: otp,
            purpose: "two-factor authentication",
          });
        },
      },
    }),
    emailOTP({
      otpLength: 6,
      expiresIn: 600,
      sendVerificationOTP: async ({ email, otp, type }) => {
        await sendOtpEmail({
          to: email,
          otpCode: otp,
          purpose:
            type === "sign-in" ? "sign in to your account" : "verification",
          expiryMinutes: 10,
        });
      },
    }),
    passkey({
      rpID: passkeyRpId,
      rpName: env.PASSKEY_RP_NAME,
      origin: env.BETTER_AUTH_URL,
    }),
    nextCookies(),
  ],
});


