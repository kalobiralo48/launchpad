import fs from "node:fs/promises";
import path from "node:path";

import nodemailer, { type Transporter } from "nodemailer";

import { env } from "@/shared/lib/env";

export interface SendEmailOptions {
  to: string;
  subject: string;
  template: "verify-email" | "email-otp" | "blog-published";
  variables: Record<string, string>;
}

export interface VerificationEmailOptions {
  to: string;
  name: string;
  verifyUrl: string;
}

export interface OtpEmailOptions {
  to: string;
  name?: string;
  otpCode: string;
  purpose: string;
  expiryMinutes?: number;
}

export interface BlogPublishedEmailOptions {
  to: string;
  recipientEmail: string;
  title: string;
  excerpt: string;
  articleUrl: string;
  unsubscribeUrl: string;
  settingsUrl: string;
  authorName: string;
  authorAvatarUrl?: string | null;
  coverImageUrl?: string | null;
  categoryName?: string | null;
  readingTimeMinutes: number;
  publishedDate: string;
}

const TEMPLATE_FILES: Record<SendEmailOptions["template"], string> = {
  "verify-email": "verify-email.html",
  "email-otp": "email-otp.html",
  "blog-published": "blog-published.html",
};

const APP_NAME = "StarterKit";

export function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeHttpUrl(raw?: string | null): string | null {
  if (!raw) {
    return null;
  }
  const trimmed = raw.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return escapeHtml(trimmed);
  }
  return null;
}

async function readTemplateFile(
  templateName: SendEmailOptions["template"],
): Promise<string> {
  const fileName = TEMPLATE_FILES[templateName];
  // eslint-disable-next-line security/detect-non-literal-fs-filename -- templateName is constrained to the literal TEMPLATE_FILES allowlist
  return fs.readFile(
    path.join(process.cwd(), "src", "features", "email", "templates", fileName),
    "utf-8",
  );
}

export async function renderTemplate(
  templateName: SendEmailOptions["template"],
  variables: Record<string, string>,
): Promise<string> {
  let content = await readTemplateFile(templateName);

  for (const [key, value] of Object.entries(variables)) {
    content = content.replaceAll(`{{${key}}}`, value);
  }

  return content;
}

const createTransporter = (): Transporter | null => {
  if (!env.SMTP_USER || !env.SMTP_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
};

const transporter = createTransporter();

export async function sendEmail({
  to,
  subject,
  template,
  variables,
}: SendEmailOptions): Promise<void> {
  const html = await renderTemplate(template, variables);

  if (!transporter) {
    console.warn(
      `[Email Mock (${template})] Sent to: ${to} | Subject: "${subject}"`,
    );
    return;
  }

  await transporter.sendMail({
    from: env.EMAIL_FROM,
    to,
    subject,
    html,
  });
}

export async function sendVerificationEmail({
  to,
  name,
  verifyUrl,
}: VerificationEmailOptions): Promise<void> {
  await sendEmail({
    to,
    subject: "Verify your email address",
    template: "verify-email",
    variables: {
      name: escapeHtml(name || "there"),
      verifyUrl,
      appName: APP_NAME,
      supportEmail: "support@starterkit.local",
    },
  });
}

export async function sendOtpEmail({
  to,
  name,
  otpCode,
  purpose,
  expiryMinutes = 10,
}: OtpEmailOptions): Promise<void> {
  await sendEmail({
    to,
    subject: `Your verification code: ${otpCode}`,
    template: "email-otp",
    variables: {
      name: escapeHtml(name ?? "there"),
      otpCode: escapeHtml(otpCode),
      purpose: escapeHtml(purpose),
      expiryMinutes: String(expiryMinutes),
      appName: APP_NAME,
    },
  });
}

function buildAuthorAvatarHtml(authorName: string, avatarUrl?: string | null): string {
  const safeAvatar = sanitizeHttpUrl(avatarUrl);
  if (safeAvatar) {
    return `<td style="padding-right:12px;vertical-align:middle;"><img src="${safeAvatar}" alt="${escapeHtml(authorName)}" width="36" height="36" style="display:block;width:36px;height:36px;border-radius:9999px;object-fit:cover;border:1px solid #E5E7EB;" /></td>`;
  }
  const initial = escapeHtml(authorName.trim().charAt(0).toUpperCase() || "A");
  return `<td style="padding-right:12px;vertical-align:middle;"><div style="width:36px;height:36px;border-radius:9999px;background-color:#EFF6FF;border:1px solid #BFDBFE;color:#2563EB;font-weight:700;font-size:14px;line-height:36px;text-align:center;">${initial}</div></td>`;
}

function buildCoverImageBlock(coverUrl?: string | null, title?: string): string {
  const safeCover = sanitizeHttpUrl(coverUrl);
  if (!safeCover) {
    return "";
  }
  return `<tr><td style="padding:24px 32px 0 32px;"><img src="${safeCover}" alt="${escapeHtml(title ?? "Article cover")}" width="536" style="display:block;width:100%;max-height:260px;object-fit:cover;border-radius:12px;border:1px solid #E5E7EB;" /></td></tr>`;
}

function buildCategoryBadge(categoryName?: string | null): string {
  if (!categoryName) {
    return "";
  }
  return `<span style="display:inline-block;background-color:#EFF6FF;color:#2563EB;border:1px solid #BFDBFE;border-radius:9999px;padding:4px 12px;font-size:11px;font-weight:600;">${escapeHtml(categoryName)}</span>`;
}

export async function sendBlogPublishedEmail(
  options: BlogPublishedEmailOptions,
): Promise<void> {
  const safeExcerpt =
    options.excerpt.trim() ||
    "A new article was just published on StarterKit. Click below to read the complete post.";

  await sendEmail({
    to: options.to,
    subject: `New Article: ${options.title}`,
    template: "blog-published",
    variables: {
      appName: APP_NAME,
      title: escapeHtml(options.title),
      excerptText: escapeHtml(safeExcerpt),
      excerptHtml: escapeHtml(safeExcerpt),
      articleUrl: sanitizeHttpUrl(options.articleUrl) ?? "#",
      unsubscribeUrl: sanitizeHttpUrl(options.unsubscribeUrl) ?? "#",
      settingsUrl: sanitizeHttpUrl(options.settingsUrl) ?? "#",
      authorName: escapeHtml(options.authorName),
      authorAvatarHtml: buildAuthorAvatarHtml(
        options.authorName,
        options.authorAvatarUrl,
      ),
      coverImageBlockHtml: buildCoverImageBlock(
        options.coverImageUrl,
        options.title,
      ),
      categoryBadgeHtml: buildCategoryBadge(options.categoryName),
      readingTime: String(Math.max(1, options.readingTimeMinutes)),
      publishedDate: escapeHtml(options.publishedDate),
      recipientEmail: escapeHtml(options.recipientEmail),
      year: String(new Date().getFullYear()),
    },
  });
}
