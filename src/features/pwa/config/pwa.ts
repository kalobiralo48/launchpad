export const pwaConfig = {
  /**
   * Master switch to enable or disable all PWA and Web Push features.
   * Can be toggled here or via NEXT_PUBLIC_PWA_ENABLED in your environment.
   */
  enabled: process.env.NEXT_PUBLIC_PWA_ENABLED !== "false",

  name: "StarterKit",
  shortName: "StarterKit",
  description: "Next.js 16 Production Starter Kit with Auth, CMS & Dashboard",
  startUrl: "/dashboard",
  themeColor: "#0f172a",
  backgroundColor: "#ffffff",
  display: "standalone" as const,
  scope: "/",
  orientation: "portrait-primary" as const,

  swPath: "/sw.js",
};
