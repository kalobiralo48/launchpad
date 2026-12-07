import { headers } from "next/headers";

import { auth } from "../config/auth";
import type {
  DisableTwoFactorParams,
  EnableTwoFactorParams,
  GenerateBackupCodesParams,
  SendTwoFactorOtpParams,
  VerifyBackupCodeParams,
  VerifyTotpParams,
  VerifyTwoFactorOtpParams,
  ViewBackupCodesParams,
} from "../types/two-factor";

export async function enableTwoFactor(
  params?: EnableTwoFactorParams,
): ReturnType<typeof auth.api.enableTwoFactor> {
  const reqHeaders = await headers();
  return auth.api.enableTwoFactor({
    headers: reqHeaders,
    body: {
      password: params?.password,
      method: params?.method,
      issuer: params?.issuer,
    },
  });
}

export async function disableTwoFactor(
  params?: DisableTwoFactorParams,
): ReturnType<typeof auth.api.disableTwoFactor> {
  const reqHeaders = await headers();
  return auth.api.disableTwoFactor({
    headers: reqHeaders,
    body: {
      password: params?.password,
    },
  });
}

export async function getTotpUri(params?: {
  password?: string;
}): ReturnType<typeof auth.api.getTOTPURI> {
  const reqHeaders = await headers();
  return auth.api.getTOTPURI({
    headers: reqHeaders,
    body: {
      password: params?.password,
    },
  });
}

export async function verifyTotp({
  code,
  trustDevice,
}: VerifyTotpParams): ReturnType<typeof auth.api.verifyTOTP> {
  const reqHeaders = await headers();
  return auth.api.verifyTOTP({
    headers: reqHeaders,
    body: {
      code,
      trustDevice,
    },
  });
}

export async function sendTwoFactorOtp(
  params?: SendTwoFactorOtpParams,
): ReturnType<typeof auth.api.sendTwoFactorOTP> {
  const reqHeaders = await headers();
  return auth.api.sendTwoFactorOTP({
    headers: reqHeaders,
    body: {
      trustDevice: params?.trustDevice,
    },
  });
}

export async function verifyTwoFactorOtp({
  code,
  trustDevice,
}: VerifyTwoFactorOtpParams): ReturnType<typeof auth.api.verifyTwoFactorOTP> {
  const reqHeaders = await headers();
  return auth.api.verifyTwoFactorOTP({
    headers: reqHeaders,
    body: {
      code,
      trustDevice,
    },
  });
}

export async function generateBackupCodes(
  params?: GenerateBackupCodesParams,
): ReturnType<typeof auth.api.generateBackupCodes> {
  const reqHeaders = await headers();
  return auth.api.generateBackupCodes({
    headers: reqHeaders,
    body: {
      password: params?.password,
    },
  });
}

export async function viewBackupCodes(
  params?: ViewBackupCodesParams,
): ReturnType<typeof auth.api.viewBackupCodes> {
  const reqHeaders = await headers();
  return auth.api.viewBackupCodes({
    headers: reqHeaders,
    body: {
      userId: params?.userId,
    },
  });
}

export async function verifyBackupCode({
  code,
  disableSession,
  trustDevice,
}: VerifyBackupCodeParams): ReturnType<typeof auth.api.verifyBackupCode> {
  const reqHeaders = await headers();
  return auth.api.verifyBackupCode({
    headers: reqHeaders,
    body: {
      code,
      disableSession,
      trustDevice,
    },
  });
}
