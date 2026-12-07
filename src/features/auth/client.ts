import { passkeyClient } from "@better-auth/passkey/client";
import {
  emailOTPClient,
  twoFactorClient,
  usernameClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  plugins: [
    usernameClient(),
    twoFactorClient(),
    emailOTPClient(),
    passkeyClient(),
  ],
});

interface SessionAtomValue {
  refetch?: (queryParams?: {
    query?: { disableCookieCache?: boolean };
  }) => Promise<void>;
}

function isSessionAtomValue(val: unknown): val is SessionAtomValue {
  return typeof val === "object" && val !== null;
}

export async function syncAuthClientSession(): Promise<void> {
  authClient.$store.notify("$sessionSignal");
  const current: unknown = authClient.$store.atoms.session.get();
  if (isSessionAtomValue(current) && typeof current.refetch === "function") {
    await current.refetch({ query: { disableCookieCache: true } });
  }
}
