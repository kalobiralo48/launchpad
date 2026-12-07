export interface ParsedUserAgent {
  browser: string;
  os: string;
  isMobile: boolean;
}

function detectOs(ua: string): string {
  if (ua.includes("mac os") || ua.includes("macintosh")) return "macOS";
  if (ua.includes("windows")) return "Windows";
  if (ua.includes("android")) return "Android";
  if (ua.includes("iphone") || ua.includes("ipad") || ua.includes("ios")) return "iOS";
  if (ua.includes("linux")) return "Linux";
  return "Desktop";
}

function detectBrowser(ua: string): string {
  if (ua.includes("edg/")) return "Microsoft Edge";
  if (ua.includes("chrome") && !ua.includes("edg/")) return "Google Chrome";
  if (ua.includes("safari") && !ua.includes("chrome")) return "Apple Safari";
  if (ua.includes("firefox")) return "Mozilla Firefox";
  return "Web Browser";
}

export function parseUserAgent(uaString?: string | null): ParsedUserAgent {
  if (!uaString) {
    return { browser: "Unknown Browser", os: "Unknown OS", isMobile: false };
  }

  const ua = uaString.toLowerCase();
  const os = detectOs(ua);
  const browser = detectBrowser(ua);
  const isMobile = ua.includes("mobile") || ua.includes("android") || ua.includes("iphone");

  return { browser, os, isMobile };
}
