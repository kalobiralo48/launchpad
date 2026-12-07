export function isUserAdmin(user?: {
  id?: string;
  email?: string | null;
  role?: string | null;
} | null): boolean {
  if (!user) return false;

  if (user.role === "admin") return true;

  const adminEnv = process.env.ADMIN_EMAILS ?? "";
  const adminEmails = adminEnv
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (user.email && adminEmails.includes(user.email.toLowerCase())) {
    return true;
  }

  return false;
}
