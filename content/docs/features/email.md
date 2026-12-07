---
title: Transactional Email
description: Nodemailer SMTP integration with HTML templates, XSS entity escaping, URL sanitization, and editorial blog newsletters.
section: features
order: 3
---

`src/features/email/` sends transactional verification emails, OTP codes, and formatted **Article Alert** newsletters using Nodemailer and HTML templates.

## Key Files

- `src/features/email/services/email-service.ts` — `sendEmail`, `sendVerificationEmail`, `sendOtpEmail`, `sendBlogPublishedEmail`, `escapeHtml`, `renderTemplate`.
- `src/features/email/templates/verify-email.html` — Email verification template.
- `src/features/email/templates/email-otp.html` — 6-digit OTP template.
- `src/features/email/templates/blog-published.html` — Studio-styled editorial blog newsletter template.

## Configuration

```dotenv title=".env"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="465"
SMTP_USER="your-address@gmail.com"
SMTP_PASS="your-16-char-app-password"
EMAIL_FROM="Launchpad <your-address@gmail.com>"
```

> [!NOTE]
> If `SMTP_USER` or `SMTP_PASS` is empty, `sendEmail` operates in mock mode and prints `[Email Mock (...)]` to the server logs.

## Usage

```ts title="Sending a Verification or Blog Alert Email"
import { sendVerificationEmail, sendBlogPublishedEmail } from "@/features/email";

await sendVerificationEmail({
  to: "member@example.com",
  name: "Ada",
  verifyUrl: "https://example.com/verify?token=...",
});
```

Every dynamic string injected into HTML templates passes through `escapeHtml()` and `sanitizeHttpUrl()`.

## Removing the Email Feature

If you use an external email SDK (such as Resend or Postmark) instead of Nodemailer:

1. Replace the transporter inside `src/features/email/services/email-service.ts` while keeping the exported function signatures (`sendVerificationEmail`, `sendOtpEmail`, `sendBlogPublishedEmail`).
2. Or remove `src/features/email/` completely after removing its imports from `src/features/auth/config/auth.ts`, `src/features/blog/services/notification-actions.ts`, and `eslint.config.mjs` (`auth -> email` and `blog -> email` rules).

