export interface SendEmailOtpParams {
  email: string;
  type: "sign-in" | "email-verification" | "forget-password" | "change-email";
}

export interface SignInEmailOtpParams {
  email: string;
  otp: string;
  name?: string;
}

export interface VerifyEmailOtpParams {
  email: string;
  otp: string;
}
