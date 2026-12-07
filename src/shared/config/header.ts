import type { HeaderConfig } from "../types/header";

export const headerConfig: HeaderConfig = {
  logo: {
    title: "Launchpad",
    subtitle: "",
    href: "/",
  },
  navItems: [
    {
      title: "Solutions",
      items: [
        {
          title: "Advanced Auth",
          href: "/docs/features/auth",
          description: "Passkey, 2FA TOTP, and Email OTP authentication.",
          badge: "New",
          icon: "ShieldCheck",
        },
        {
          title: "Database & ORM",
          href: "/docs/features/db",
          description: "PostgreSQL with Drizzle ORM and type-safe migrations.",
          icon: "Database",
        },
        {
          title: "Centralized Dialogs",
          href: "/docs/features/shared-ui",
          description: "Stack-capable modals with optimistic updates & rollback.",
          icon: "Layers",
        },
        {
          title: "Transactional Email",
          href: "/docs/features/email",
          description: "Google SMTP integration with custom HTML templates.",
          icon: "Mail",
        },
      ],
    },
    {
      title: "Services",
      href: "/services",
    },
    {
      title: "Blog",
      href: "/blog",
    },
    {
      title: "Docs",
      href: "/docs",
    },
  ],
  actions: {
    signUp: {
      title: "Get started",
      href: "/auth/sign-up",
      variant: "default",
    },
  },
};
