import { headers } from "next/headers";

import { auth } from "../config/auth";
import type { SocialSignInParams } from "../types/params";

export async function signInWithSocial({
  provider,
  callbackURL,
}: SocialSignInParams): ReturnType<typeof auth.api.signInSocial> {
  const reqHeaders = await headers();
  return auth.api.signInSocial({
    headers: reqHeaders,
    body: {
      provider,
      callbackURL,
    },
  });
}
