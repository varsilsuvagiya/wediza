import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { occasionSchema, weddingOccasion } from "@/lib/occasions";

const read = (p: string) => readFileSync(p, "utf8");
const CUSTOMER = "00000000-0000-4000-8000-000000000001";
let db: PGlite;

/** The tables and conversion function the migration builds on, then a project from before it, then the migration. */
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin; create role service_role nologin;
    create schema auth; create table auth.users (id uuid primary key); create function auth.uid() returns uuid language sql as $$ select null::uuid $$;
    create domain citext as text;`);
  await db.exec(read("supabase/migrations/20261130000001_init.sql").replace(/^create extension.*$/gim, "")); // not in PGlite, not needed here
  await db.exec(read("supabase/migrations/20261130000006_convert_inquiry.sql"));
  await db.exec(`
    insert into customers (id, full_name, phone) values ('${CUSTOMER}', 'Test', '+919825012345');
    insert into weddings (code, customer_id) values ('OLD-1', '${CUSTOMER}');
    insert into templates (key, name) values ('rajwada', 'Rajwada');
  `);
  await db.exec(read("supabase/migrations/20270101000001_occasions.sql"));
}, 60_000);
afterAll(async () => void (await db?.close()));

const convert = async (occasion: string | null) => {
  const col = occasion ? ", occasion" : "";
  const val = occasion ? `, '${occasion}'` : "";
  const { rows } = await db.query<{ id: string }>(
    `insert into inquiry_forms (customer_id, schema_snapshot, token_hash, status, expires_at${col})
     values ('${CUSTOMER}', '{}', gen_random_uuid()::text, 'submitted', now() + interval '1 day'${val}) returning id`);
  const project = await db.query<{ id: string }>(
    `select convert_inquiry_to_wedding($1, '{"groom_name":"A","languages":["en"]}', '[{"kind":"custom","name":{"en":"Lunch"}}]') as id`, [rows[0].id]);
  const r = await db.query<{ occasion: string }>("select occasion from weddings where id = $1", [project.rows[0].id]);
  return r.rows[0]?.occasion;
};

describe("occasions migration", () => {
  it("makes existing projects and designs weddings", async () => {
    expect((await db.query("select occasion from weddings where code = 'OLD-1'")).rows).toEqual([{ occasion: "wedding" }]);
    expect((await db.query("select occasions from templates")).rows).toEqual([{ occasions: ["wedding"] }]);
  });

  it("seeds rows the app accepts, with only the wedding active", async () => {
    const { rows } = await db.query("select slug, name, people, date_label, functions, hidden_fields, kankotri, status, sort_order from occasions order by sort_order");
    const parsed = rows.map((r) => occasionSchema.parse(r));
    expect(parsed.filter((o) => o.status === "active").map((o) => o.slug)).toEqual(["wedding"]);
    expect({ ...parsed[0], sort_order: 0 }).toEqual(weddingOccasion);
  });

  it("carries a form's occasion to the converted project", async () => {
    expect(await convert("baby-shower")).toBe("baby-shower");
    expect(await convert(null)).toBe("wedding");
  });

  it("refuses an unknown occasion", async () => {
    await expect(db.query(`insert into weddings (code, customer_id, occasion) values ('X', '${CUSTOMER}', 'nope')`)).rejects.toThrow(/foreign key/);
  });

  it("can be rolled back", async () => {
    await db.exec(read("supabase/rollback/20270101000001_occasions.down.sql"));
    expect((await db.query("select to_regclass('public.occasions') as t")).rows).toEqual([{ t: null }]);
  });
});
