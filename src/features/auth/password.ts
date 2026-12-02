import "server-only";
import { sql } from "@/lib/db/sql";
import { hashPassword, verifyPassword } from "@/lib/password";

export type AdminCredentials = { user_id: string; password_hash: string | null; legacy_password_hash: string | null } | null;

// Valid scrypt hash of a random string: verifying against it costs the same as a real check.
const DUMMY = "scrypt$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

/**
 * Checks an admin password. Prefers the app's scrypt hash; falls back to the bcrypt hash copied
 * from Supabase Auth (checked in Postgres with pgcrypto) and upgrades it to scrypt on success.
 */
export async function verifyAdminPassword(admin: AdminCredentials, password: string): Promise<boolean> {
  if (!admin) {
    await verifyPassword(password, DUMMY);
    return false;
  }
  if (admin.password_hash) return verifyPassword(password, admin.password_hash);
  if (!admin.legacy_password_hash) {
    await verifyPassword(password, DUMMY);
    return false;
  }
  const [r] = await sql<{ ok: boolean }[]>`select verify_legacy_admin_password(${admin.user_id}, ${password}) as ok`;
  if (r?.ok !== true) return false;
  await setAdminPassword(admin.user_id, password);
  return true;
}

/** Stores a new scrypt hash and drops the legacy bcrypt hash. */
export async function setAdminPassword(userId: string, password: string): Promise<void> {
  await sql`
    update admin_users
       set password_hash = ${await hashPassword(password)}, legacy_password_hash = null, password_changed_at = now()
     where user_id = ${userId}`;
}

/** Credentials by email (login) or id (password change). */
export async function adminCredentials(by: { email: string } | { userId: string }): Promise<(NonNullable<AdminCredentials> & { active: boolean }) | null> {
  const rows =
    "email" in by
      ? await sql<(NonNullable<AdminCredentials> & { active: boolean })[]>`select user_id, active, password_hash, legacy_password_hash from admin_users where email = ${by.email}`
      : await sql<(NonNullable<AdminCredentials> & { active: boolean })[]>`select user_id, active, password_hash, legacy_password_hash from admin_users where user_id = ${by.userId}`;
  return rows[0] ?? null;
}
