import postgres from "postgres";
import { randomBytes, scryptSync } from "node:crypto";
const sql = postgres(process.env.DATABASE_URL, { prepare: false });
const salt = randomBytes(16);
const hash = `scrypt$${salt.toString("base64url")}$${scryptSync("TEST-LOG-pass-123456", salt, 32, { N: 16384, r: 8, p: 1 }).toString("base64url")}`;
try {
  const r = await sql`insert into admin_users (user_id, role, display_name, email, password_hash, active)
    values (gen_random_uuid(), 'owner', 'TEST-LOG Admin', 'test-log-admin@example.test', ${hash}, true) returning user_id`;
  console.log(r[0]);
} catch (e) {
  console.log("ERR", e.message);
}
await sql.end();
