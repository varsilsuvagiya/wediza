import "server-only";
import { cookies, headers } from "next/headers";
import { sql } from "@/lib/db/sql";
import { generateToken, hashToken, isWellFormedToken } from "@/lib/tokens";

/** httpOnly cookie that holds the raw session token. Only its SHA-256 hash is stored in admin_sessions. */
export const ADMIN_COOKIE = "wz_admin";
const SESSION_DAYS = 7;

export type SessionAdmin = { userId: string; email: string; displayName: string; role: string };

/** Creates a session row and sets the cookie. Call only after the password was verified. */
export async function createAdminSession(userId: string): Promise<void> {
  const { token, hash } = generateToken();
  const h = await headers();
  const rawIp = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
  const ip = rawIp && /^[0-9a-fA-F:.]+$/.test(rawIp) ? rawIp : null;
  const expires = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await sql`
    insert into admin_sessions (user_id, token_hash, expires_at, ip, user_agent)
    values (${userId}, ${hash}, ${expires.toISOString()}, ${ip}, ${h.get("user-agent")?.slice(0, 500) ?? null})`;
  // Opportunistic cleanup of expired sessions.
  await sql`delete from admin_sessions where expires_at < now()`;

  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

/** The admin behind the current cookie, or null. Inactive admins and expired sessions count as signed out. */
export async function readAdminSession(): Promise<SessionAdmin | null> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!isWellFormedToken(token)) return null;
  const [row] = await sql<{ user_id: string; email: string; display_name: string; role: string }[]>`
    select a.user_id, a.email, a.display_name, a.role
      from admin_sessions s join admin_users a on a.user_id = s.user_id
     where s.token_hash = ${hashToken(token)} and s.expires_at > now() and a.active`;
  return row ? { userId: row.user_id, email: row.email, displayName: row.display_name, role: row.role } : null;
}

/** Deletes the current session row and clears the cookie. */
export async function destroyAdminSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (isWellFormedToken(token)) await sql`delete from admin_sessions where token_hash = ${hashToken(token)}`;
  store.delete(ADMIN_COOKIE);
}

/** Signs the admin out everywhere except the current session. Used after a password change. */
export async function revokeOtherSessions(userId: string): Promise<void> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  const keep = isWellFormedToken(token) ? hashToken(token) : "";
  await sql`delete from admin_sessions where user_id = ${userId} and token_hash <> ${keep}`;
}
