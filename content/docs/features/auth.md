---
title: Authentication
description: BetterAuth integration supporting email/password, Handle login, Google & GitHub OAuth, Email OTP, 2FA TOTP, and WebAuthn Passkeys.
section: features
order: 1
badge: BetterAuth
---

`src/features/auth/` provides complete session management, route protection, and multi-factor authentication powered by BetterAuth and Drizzle ORM.

## Key Files

- `src/features/auth/config/auth.ts` — Server BetterAuth instance, Drizzle adapter, plugins (`username`, `twoFactor`, `emailOTP`, `passkey`), and custom `user.additionalFields`.
- `src/features/auth/client.ts` — Client `authClient` and `syncAuthClientSession()`.
- `src/features/auth/services/session.ts` — Cached server `getSession()`.
- `src/features/auth/services/action.ts` — `createProtectedAction()` wrapper.
- `src/features/auth/components/` — `AuthDialog`, `HeroAuthCta`, `DashboardAuthShell`, and form flows.

## Configuration

Set the core secrets and optional providers in `.env`:

```dotenv title=".env"
BETTER_AUTH_SECRET="your-32-plus-char-secret"
BETTER_AUTH_URL="http://localhost:3000"
PASSKEY_RP_ID="localhost"
PASSKEY_RP_NAME="Launchpad"

# Optional OAuth
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
```

To add custom fields to the `user` table, update `src/features/db/schemas/auth.ts` and register them under `user.additionalFields` in `src/features/auth/config/auth.ts`.

## Usage

### Server-Side Session & Protection

```ts title="Server Component or Action"
import { getSession } from "@/features/auth/services/session";

const session = await getSession();
if (!session?.user) {
  redirect("/");
}
```

### Client Components & Dialogs

```tsx title="Opening AuthDialog"
import { AuthDialog } from "@/features/auth/components/auth-dialog";
import { useDialog } from "@/shared/hooks/use-dialog";

const { openDialog } = useDialog();
openDialog(AuthDialog, { initialMode: "sign-in", redirectUrl: "/dashboard" });
```

## Removing Optional Auth Methods

- **Disable an OAuth provider**: Leave its `*_CLIENT_ID` and `*_CLIENT_SECRET` unset in `.env` and remove its button from `src/features/auth/components/oauth-buttons.tsx`.
- **Disable Passkeys or 2FA**: Remove `passkey()` / `twoFactor()` from `plugins` in `src/features/auth/config/auth.ts` and `src/features/auth/client.ts`, then remove the corresponding UI cards in `profile` and `settings`.

> [!WARNING]
> Because `auth` is a foundational dependency allowed for all features in `eslint.config.mjs`, do not remove `src/features/auth/` entirely unless replacing `getSession()` and `createProtectedAction()` across `(protected)` routes.

