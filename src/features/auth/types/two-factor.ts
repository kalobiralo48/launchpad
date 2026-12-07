export type TwoFactorMethod =
  | "totp"
  | "passkey"
  | "email_otp"
  | "backup_code";

export interface AvailableTwoFactorMethods {
  twoFactorEnabled: boolean;
  methods: TwoFactorMethod[];
  hasPasskeys: boolean;
  hasTotp: boolean;
  hasBackupCodes: boolean;
  hasEmailOtp: boolean;
}

export interface EnableTwoFactorParams {
  password?: string;
  method?: "totp" | "otp";
  issuer?: string;
}

export interface DisableTwoFactorParams {
  password?: string;
}

export interface VerifyTotpParams {
  code: string;
  trustDevice?: boolean;
}

export interface SendTwoFactorOtpParams {
  trustDevice?: boolean;
}

export interface VerifyTwoFactorOtpParams {
  code: string;
  trustDevice?: boolean;
}

export interface VerifyBackupCodeParams {
  code: string;
  disableSession?: boolean;
  trustDevice?: boolean;
}

export interface GenerateBackupCodesParams {
  password?: string;
}

export interface ViewBackupCodesParams {
  userId?: string;
}
