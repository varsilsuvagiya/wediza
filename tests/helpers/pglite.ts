import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const MIGRATION = "supabase/migrations/20261211000001_security_step3.sql";
const ROLLBACK = "supabase/rollback/20261211000001_security_step3.down.sql";
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

/** A throwaway in-process Postgres with the step 3 migration applied (the Supabase REST roles stubbed). */
export async function freshDb(): Promise<PGlite> {
  const db = new PGlite();
  await db.exec("create role anon nologin; create role authenticated nologin;");
  await db.exec(read(MIGRATION));
  return db;
}

export const rollbackSql = () => read(ROLLBACK);
export const migrationSql = () => read(MIGRATION);

/** Minimal stand-in for the postgres.js tagged template the app uses: sql`select ${x}` -> rows. */
export function sqlAdapter(db: PGlite) {
  const run = (strings: TemplateStringsArray, ...values: unknown[]) => {
    const text = strings.reduce((acc, s, i) => acc + s + (i < values.length ? `$${i + 1}` : ""), "");
    return db.query(text, values as never[]).then((r) => r.rows as Record<string, unknown>[]);
  };
  return run;
}
