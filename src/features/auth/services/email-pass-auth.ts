import { headers } from "next/headers";

import { auth } from "../config/auth";
import type {
  SignInParams,
  SignUpParams,
  VerifyEmailParams,
} from "../types/params";
import { generateUsername } from "../utils/username";

export async function signUp({
  email,
  password,
  name,
  username,
}: SignUpParams): ReturnType<typeof auth.api.signUpEmail> {
  const reqHeaders = await headers();
  const resolvedUsername = username ?? generateUsername(email);
  const resolvedName = name ?? resolvedUsername;

  return auth.api.signUpEmail({
    headers: reqHeaders,
    body: {
      email,
      password,
      name: resolvedName,
      username: resolvedUsername,
    },
  });
}

export async function signIn({
  identifier,
  password,
}: SignInParams): Promise<
  | Awaited<ReturnType<typeof auth.api.signInEmail>>
  | Awaited<ReturnType<typeof auth.api.signInUsername>>
> {
  const reqHeaders = await headers();
  const isEmail = identifier.includes("@");

  if (isEmail) {
    return auth.api.signInEmail({
      headers: reqHeaders,
      body: {
        email: identifier,
        password,
      },
    });
  }

  return auth.api.signInUsername({
    headers: reqHeaders,
    body: {
      username: identifier,
      password,
    },
  });
}

export async function signOut(): ReturnType<typeof auth.api.signOut> {
  const reqHeaders = await headers();
  return auth.api.signOut({
    headers: reqHeaders,
  });
}

export async function verifyEmail({
  token,
}: VerifyEmailParams): ReturnType<typeof auth.api.verifyEmail> {
  const reqHeaders = await headers();
  return auth.api.verifyEmail({
    headers: reqHeaders,
    query: {
      token,
    },
  });
}

export async function resendVerificationEmail(
  email: string,
): ReturnType<typeof auth.api.sendVerificationEmail> {
  const reqHeaders = await headers();
  return auth.api.sendVerificationEmail({
    headers: reqHeaders,
    body: {
      email,
    },
  });
}

export async function isUsernameAvailable(
  usernameToCheck: string,
): ReturnType<typeof auth.api.isUsernameAvailable> {
  const reqHeaders = await headers();

  return auth.api.isUsernameAvailable({
    headers: reqHeaders,
    body: {
      username: usernameToCheck,
    },
  });
}
