import { headers } from "next/headers";

import { auth } from "../config/auth";
import type {
  DeletePasskeyParams,
  UpdatePasskeyParams,
  VerifyPasskeyAuthParams,
  VerifyPasskeyRegistrationParams,
} from "../types/passkey";

export async function generatePasskeyRegistrationOptions(): ReturnType<
  typeof auth.api.generatePasskeyRegistrationOptions
> {
  const reqHeaders = await headers();
  return auth.api.generatePasskeyRegistrationOptions({
    headers: reqHeaders,
  });
}

export async function verifyPasskeyRegistration({
  response,
  name,
  createSession,
}: VerifyPasskeyRegistrationParams): ReturnType<
  typeof auth.api.verifyPasskeyRegistration
> {
  const reqHeaders = await headers();
  return auth.api.verifyPasskeyRegistration({
    headers: reqHeaders,
    body: {
      response,
      name,
      createSession,
    },
  });
}

export async function generatePasskeyAuthenticationOptions(): ReturnType<
  typeof auth.api.generatePasskeyAuthenticationOptions
> {
  const reqHeaders = await headers();
  return auth.api.generatePasskeyAuthenticationOptions({
    headers: reqHeaders,
  });
}

export async function verifyPasskeyAuthentication({
  response,
}: VerifyPasskeyAuthParams): ReturnType<
  typeof auth.api.verifyPasskeyAuthentication
> {
  const reqHeaders = await headers();
  return auth.api.verifyPasskeyAuthentication({
    headers: reqHeaders,
    body: {
      response,
    },
  });
}

export async function listPasskeys(): ReturnType<
  typeof auth.api.listPasskeys
> {
  const reqHeaders = await headers();
  return auth.api.listPasskeys({
    headers: reqHeaders,
  });
}

export async function updatePasskey({
  id,
  name,
}: UpdatePasskeyParams): ReturnType<typeof auth.api.updatePasskey> {
  const reqHeaders = await headers();
  return auth.api.updatePasskey({
    headers: reqHeaders,
    body: {
      id,
      name,
    },
  });
}

export async function deletePasskey({
  id,
}: DeletePasskeyParams): ReturnType<typeof auth.api.deletePasskey> {
  const reqHeaders = await headers();
  return auth.api.deletePasskey({
    headers: reqHeaders,
    body: {
      id,
    },
  });
}
