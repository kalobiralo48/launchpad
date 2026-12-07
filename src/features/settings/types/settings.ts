export type ThemeMode = "light" | "dark" | "system";

export interface ConnectedAccountItem {
  id: string;
  providerId: string;
  createdAt: Date;
}

export interface UserPasskeyItem {
  id: string;
  name: string | null;
  deviceType: string;
  createdAt: Date | null;
}

export interface NotificationPreferences {
  securityAlerts: boolean;
  systemUpdates: boolean;
  marketingEmails: boolean;
  weeklyDigest: boolean;
}

export interface RegionalPreferences {
  timezone: string;
  dateFormat: string;
  language: string;
}
