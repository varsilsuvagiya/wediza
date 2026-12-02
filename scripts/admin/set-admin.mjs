#!/usr/bin/env node
/**
 * Create an admin, or reset an existing admin's password (matched by email).
 *   node scripts/admin/set-admin.mjs --email you@studio.in --name "Your Name" --password "long-password"
 * Reads DATABASE_URL from .env / .env.local.
 * Signs the admin out of every device.
 */
import { existsSync } from "node:fs";
import { randomBytes, scrypt as scryptCb } from "node:crypto";
import { promisify } from "node:util";
import postgres from "postgres";

for (const f of [".env.local", ".env"]) if (existsSync(f)) process.loadEnvFile(f);

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith("--") ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
const email = String(args.email ?? "").trim().toLowerCase();
const password = String(args.password ?? "");
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || password.length < 10) {
  console.error('Usage: node scripts/admin/set-admin.mjs --email you@studio.in --name "Name" --password "10+ characters"');
  process.exit(1);
}

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error("DATABASE_URL must be set.");
  process.exit(1);
}

// Same format and parameters as src/lib/password.ts.
const scrypt = promisify(scryptCb);
const salt = randomBytes(16);
const hash = await scrypt(password, salt, 32, { N: 16384, r: 8, p: 1 });
const passwordHash = `scrypt$${salt.toString("base64url")}$${hash.toString("base64url")}`;

const sql = postgres(dbUrl, { prepare: false, max: 1 });
try {
  const [existing] = await sql`select user_id from admin_users where email = ${email}`;
  if (existing) {
    await sql`
      update admin_users
         set password_hash = ${passwordHash}, legacy_password_hash = null, password_changed_at = now(), active = true,
             display_name = coalesce(${args.name ?? null}, display_name)
       where user_id = ${existing.user_id}`;
    await sql`delete from admin_sessions where user_id = ${existing.user_id}`;
    console.log(`Password reset for ${email}. All sessions signed out.`);
  } else {
    await sql`
      insert into admin_users (email, display_name, password_hash, password_changed_at)
      values (${email}, ${args.name || email.split("@")[0]}, ${passwordHash}, now())`;
    console.log(`Admin ${email} created.`);
  }
} finally {
  await sql.end();
}
