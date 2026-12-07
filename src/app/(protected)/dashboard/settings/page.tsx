import { redirect } from "next/navigation";
import type { JSX } from "react";

import { getSession } from "@/features/auth/services/session";
import {
  isUserAdmin,
  PwaInstallPrompt,
  SettingsAdminPushSection,
  SettingsPushNotificationSection,
} from "@/features/pwa";
import {
  getUserAccounts,
  getUserBlogEmailSubscription,
  getUserPasskeys,
  SettingsAccountsSection,
  SettingsNotificationsSection,
  SettingsPasskeysSection,
  SettingsRegionalSection,
  SettingsShell,
  SettingsThemeSection,
} from "@/features/settings";

export const instant = false;

export default async function SettingsPage(): Promise<JSX.Element> {
  const session = await getSession();

  if (!session?.user) {
    redirect("/");
  }

  const [accounts, passkeys, blogEmailSubscribed] = await Promise.all([
    getUserAccounts(),
    getUserPasskeys(),
    getUserBlogEmailSubscription(),
  ]);

  const isAdmin = isUserAdmin(session.user);

  return (
    <SettingsShell
      appearanceSlot={
        <>
          <SettingsThemeSection />
          <PwaInstallPrompt />
        </>
      }
      notificationsSlot={
        <>
          <SettingsNotificationsSection initialBlogEmailSubscribed={blogEmailSubscribed} />
          <SettingsPushNotificationSection />
        </>
      }
      securitySlot={
        <>
          <SettingsAccountsSection accounts={accounts} />
          <SettingsPasskeysSection passkeys={passkeys} />
        </>
      }
      regionalSlot={<SettingsRegionalSection />}
      adminSlot={isAdmin ? <SettingsAdminPushSection /> : undefined}
    />
  );
}
