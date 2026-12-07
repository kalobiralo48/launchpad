import { eq } from "drizzle-orm";

import { db, passkey, twoFactor, user } from "@/features/db";

import type {
  AvailableTwoFactorMethods,
  TwoFactorMethod,
} from "../types/two-factor";

import { getSession } from "./session";

export interface GetAvailableTwoFactorMethodsParams {
  userId?: string;
  email?: string;
}

const EMPTY_TWO_FACTOR_METHODS: AvailableTwoFactorMethods = {
  twoFactorEnabled: false,
  methods: [],
  hasPasskeys: false,
  hasTotp: false,
  hasBackupCodes: false,
  hasEmailOtp: false,
};

async function resolveTargetUser(
  params?: GetAvailableTwoFactorMethodsParams,
): Promise<typeof user.$inferSelect | undefined> {
  if (params?.userId) {
    return db.query.user.findFirst({
      where: eq(user.id, params.userId),
    });
  }

  if (params?.email) {
    return db.query.user.findFirst({
      where: eq(user.email, params.email),
    });
  }

  const session = await getSession();

  if (!session?.user) {
    return undefined;
  }

  return db.query.user.findFirst({
    where: eq(user.id, session.user.id),
  });
}

function buildMethodsList(factors: {
  hasPasskeys: boolean;
  hasTotp: boolean;
  hasEmailOtp: boolean;
  hasBackupCodes: boolean;
}): TwoFactorMethod[] {
  const methods: TwoFactorMethod[] = [];
  if (factors.hasPasskeys) {
    methods.push("passkey");
  }
  if (factors.hasTotp) {
    methods.push("totp");
  }
  if (factors.hasEmailOtp) {
    methods.push("email_otp");
  }
  if (factors.hasBackupCodes) {
    methods.push("backup_code");
  }
  return methods;
}

export async function getAvailableTwoFactorMethods(
  params?: GetAvailableTwoFactorMethodsParams,
): Promise<AvailableTwoFactorMethods> {
  const targetUser = await resolveTargetUser(params);

  if (!targetUser?.twoFactorEnabled) {
    return EMPTY_TWO_FACTOR_METHODS;
  }

  const [twoFactorRecord, userPasskeys] = await Promise.all([
    db.query.twoFactor.findFirst({
      where: eq(twoFactor.userId, targetUser.id),
    }),
    db.query.passkey.findMany({
      where: eq(passkey.userId, targetUser.id),
    }),
  ]);

  const hasTotp = Boolean(
    twoFactorRecord?.secret && twoFactorRecord.verified !== false,
  );
  const hasBackupCodes = Boolean(
    twoFactorRecord?.backupCodes && twoFactorRecord.backupCodes.length > 0,
  );
  const hasPasskeys = userPasskeys.length > 0;
  const hasEmailOtp = Boolean(targetUser.email);

  const methods = buildMethodsList({
    hasPasskeys,
    hasTotp,
    hasEmailOtp,
    hasBackupCodes,
  });

  return {
    twoFactorEnabled: true,
    methods,
    hasPasskeys,
    hasTotp,
    hasBackupCodes,
    hasEmailOtp,
  };
}
