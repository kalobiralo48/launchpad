import { headers } from "next/headers";

import { auth } from "../config/auth";
import type {
  SendEmailOtpParams,
  SignInEmailOtpParams,
  VerifyEmailOtpParams,
} from "../types/otp";

export async function sendEmailOtp({
  email,
  type,
}: SendEmailOtpParams): ReturnType<typeof auth.api.sendVerificationOTP> {
  const reqHeaders = await headers();
  return auth.api.sendVerificationOTP({
    headers: reqHeaders,
    body: {
      email,
      type,
    },
  });
}

export async function signInWithOtp({
  email,
  otp,
  name,
}: SignInEmailOtpParams): ReturnType<typeof auth.api.signInEmailOTP> {
  const reqHeaders = await headers();
  return auth.api.signInEmailOTP({
    headers: reqHeaders,
    body: {
      email,
      otp,
      name,
    },
  });
}

export async function verifyEmailOtp({
  email,
  otp,
}: VerifyEmailOtpParams): ReturnType<typeof auth.api.verifyEmailOTP> {
  const reqHeaders = await headers();
  return auth.api.verifyEmailOTP({
    headers: reqHeaders,
    body: {
      email,
      otp,
    },
  });
}
