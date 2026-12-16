import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { readAdminSession } from "@/lib/admin-session";

export type Admin = { userId: string; email: string | undefined; displayName: string; role: string };

/**
 * Returns the active admin or null. Looks the session token up in admin_sessions on every request
 * (not just the cookie's presence). Cached per request.
 */
export const getAdmin = cache(async (): Promise<Admin | null> => {
  await connection(); // auth is always request-time; never prerendered
  const s = await readAdminSession();
  return s ? { userId: s.userId, email: s.email, displayName: s.displayName, role: s.role } : null;
});

/** Use at the top of every admin page and server action. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
