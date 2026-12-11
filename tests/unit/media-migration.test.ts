import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const UP = readFileSync("supabase/migrations/20261212000001_media_r2.sql", "utf8");
const DOWN = readFileSync("supabase/rollback/20261212000001_media_r2.down.sql", "utf8");
let db: PGlite;

beforeAll(async () => {
  db = new PGlite();
  // Only the parts of the existing tables the migration touches.
  await db.exec(`
    create table public.weddings (id uuid primary key default gen_random_uuid(), slug text);
    create table public.uploads (id uuid primary key default gen_random_uuid(), wedding_id uuid, bucket text not null, path text not null, bytes int not null default 1, created_at timestamptz not null default now());
    insert into public.weddings (slug) values ('existing-wedding');
    insert into public.uploads (bucket, path) values ('customer-private', 'forms/f1/a.jpg');
  `);
  await db.exec(UP);
}, 60_000);
afterAll(async () => void (await db.close()));

const cols = async (t: string) => (await db.query<{ column_name: string }>("select column_name from information_schema.columns where table_name = $1", [t])).rows.map((r) => r.column_name);

describe("media migration", () => {
  it("adds the columns and leaves existing rows valid and usable", async () => {
    expect(await cols("weddings")).toContain("media_epoch");
    expect(await cols("uploads")).toEqual(expect.arrayContaining(["status", "sha256", "deleted_at", "replaced_by"]));
    expect((await db.query<{ media_epoch: number }>("select media_epoch from weddings")).rows[0].media_epoch).toBe(0);
    expect((await db.query<{ status: string; deleted_at: string | null }>("select status, deleted_at from uploads")).rows[0]).toEqual({ status: "ready", deleted_at: null });
  });
  it("only allows the three upload states", async () => {
    await db.query("insert into uploads (bucket, path, status) values ('staging', 'u1', 'pending')");
    await expect(db.query("insert into uploads (bucket, path, status) values ('staging', 'u2', 'maybe')")).rejects.toThrow();
  });
  it("can be applied twice without error", async () => {
    await db.exec(UP);
    expect((await db.query("select count(*)::int n from weddings")).rows[0]).toEqual({ n: 1 });
  });
  it("rolls back cleanly, keeping the original data, and re-applies", async () => {
    await db.exec(DOWN);
    expect(await cols("weddings")).not.toContain("media_epoch");
    expect(await cols("uploads")).not.toContain("status");
    expect((await db.query("select path from uploads where path = 'forms/f1/a.jpg'")).rows).toHaveLength(1);
    await db.exec(UP);
    expect(await cols("uploads")).toContain("status");
  });
});
