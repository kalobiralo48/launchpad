import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import React from "react";

import { getSession } from "@/features/auth/services/session";
import { db, user } from "@/features/db";
import {
  checkUserHasPassword,
  getActiveSessions,
  getUserConnectedAccounts,
  NotionProfileSecurityRows,
  ProfileConnectedAccountsCard,
  ProfileDangerSection,
  ProfileIdentityCard,
  ProfileSessionsSection,
  ProfileStudioHero,
} from "@/features/profile";

export const metadata: Metadata = {
  title: "Profile • Launchpad",
  description: "Manage your Launchpad Member identity, security, sessions, and connected accounts.",
};

export const instant = false;

interface ProfilePageProps {
  searchParams: Promise<{
    section?: string;
  }>;
}

function resolveDefaultSection(
  section?: string,
): "password" | "2fa" | null {
  if (section === "password") return "password";
  if (section === "2fa") return "2fa";
  return null;
}

export default async function ProfilePage({
  searchParams,
}: ProfilePageProps): Promise<React.JSX.Element> {
  const session = await getSession();

  if (!session?.user) {
    redirect("/");
  }

  const { section } = await searchParams;
  const hasPassword = await checkUserHasPassword(session.user.id);

  const [currentUser, activeSessions, connectedProviders] = await Promise.all([
    db.query.user.findFirst({ where: eq(user.id, session.user.id) }),
    getActiveSessions(),
    getUserConnectedAccounts(session.user.id),
  ]);

  const activeUser = currentUser ?? session.user;
  const defaultOpenSection = resolveDefaultSection(section);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 p-4 sm:p-6 md:p-8">
      <ProfileStudioHero user={activeUser} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <aside className="lg:sticky lg:top-8 lg:col-span-4">
          <ProfileIdentityCard
            user={activeUser}
            hasPassword={hasPassword}
            sessionCount={activeSessions.length}
            connectedProviderCount={connectedProviders.length}
          />
        </aside>

        <main className="space-y-8 lg:col-span-8">
          <section className="space-y-3">
            <div className="space-y-0.5 px-0.5">
              <h2 className="font-secondary text-sm font-semibold text-foreground">
                Security & Authentication
              </h2>
              <p className="text-xs text-muted-foreground">
                Manage your account password and two-factor authentication protection.
              </p>
            </div>
            <NotionProfileSecurityRows
              user={{
                email: activeUser.email,
                name: activeUser.name,
              }}
              hasPassword={hasPassword}
              twoFactorEnabled={activeUser.twoFactorEnabled}
              defaultOpenSection={defaultOpenSection}
            />
          </section>

          <section className="space-y-3">
            <div className="space-y-0.5 px-0.5">
              <h2 className="font-secondary text-sm font-semibold text-foreground">
                Active Sessions
              </h2>
              <p className="text-xs text-muted-foreground">
                Review signed-in browsers and revoke access from unrecognized devices.
              </p>
            </div>
            <ProfileSessionsSection sessions={activeSessions} hideHeader={true} />
          </section>

          <section className="space-y-3">
            <div className="space-y-0.5 px-0.5">
              <h2 className="font-secondary text-sm font-semibold text-foreground">
                Connected Accounts
              </h2>
              <p className="text-xs text-muted-foreground">
                Link or unlink single sign-on providers associated with your Member profile.
              </p>
            </div>
            <ProfileConnectedAccountsCard
              connectedProviders={connectedProviders}
              hideHeader={true}
            />
          </section>

          <ProfileDangerSection />
        </main>
      </div>
    </div>
  );
}
