import type { auth } from "../config/auth";

export interface SignUpBody {
  name: string;
  email: string;
  password: string;
  username?: string;
  image?: string;
  callbackURL?: string;
}

export interface UsernameAuthApi {
  signUpEmail: (opts: {
    headers: Headers;
    body: SignUpBody;
  }) => ReturnType<typeof auth.api.signUpEmail>;
  signInUsername: (opts: {
    headers: Headers;
    body: { username: string; password: string };
  }) => ReturnType<typeof auth.api.signInEmail>;
  isUsernameAvailable: (opts: {
    headers: Headers;
    body: { username: string };
  }) => Promise<{ available: boolean }>;
}
