export interface SignUpParams {
  email: string;
  password: string;
  name?: string;
  username?: string;
}

export interface SignInParams {
  identifier: string; // Email or username
  password: string;
}

export interface VerifyEmailParams {
  token: string;
}

export interface SocialSignInParams {
  provider: "github" | "google";
  callbackURL?: string;
}
