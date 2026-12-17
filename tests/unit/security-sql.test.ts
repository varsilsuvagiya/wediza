import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { freshDb, migrationSql, rollbackSql } from "../helpers/pglite";

let db: PGlite;
beforeAll(async () => void (db = await freshDb()), 120_000);
afterAll(async () => void (await db.close()));

// Times are fixed relative to the start of an hour that is 1-2 hours ago: windows never straddle a boundary, and the database's
// housekeeping (which deletes counters older than 3 hours by the REAL clock) can never remove them mid-test.
const H = Math.floor((Date.now() - 3_600_000) / 3_600_000) * 3_600_000;
const at = (min: number, sec: number) => new Date(H + min * 60_000 + sec * 1000).toISOString();
const T0 = at(0, 10);
const one = async <T>(text: string, params: unknown[] = []) => (await db.query<T>(text, params)).rows[0];
const guard = (ip: string, item: string | null, extra = 0, at = T0, weak = 0, limits = [60, 15, 40]) =>
  one<{ pages: number; distinct_min: number; distinct_10m: number; score: number }>(
    "select * from guard_hit($1,$2,$3,$4,$5,$6,$7,$8::timestamptz)", [ip, item, ...limits, extra, weak, at],
  );

describe("rate_hit", () => {
  it("counts inside a window and starts over in the next one", async () => {
    const a = await one<{ hits: number }>("select * from rate_hit('t:a', 60, 1, $1::timestamptz)", [T0]);
    const b = await one<{ hits: number }>("select * from rate_hit('t:a', 60, 1, $1::timestamptz)", [T0]);
    const c = await one<{ hits: number }>("select * from rate_hit('t:a', 60, 1, $1::timestamptz)", [at(1, 5)]);
    expect([a!.hits, b!.hits, c!.hits]).toEqual([1, 2, 1]);
  });
  it("keeps keys apart and rejects absurd windows", async () => {
    expect((await one<{ hits: number }>("select * from rate_hit('t:other', 60, 1, $1::timestamptz)", [T0]))!.hits).toBe(1);
    await expect(db.query("select * from rate_hit('t:x', 0)")).rejects.toThrow(/bad window/);
  });
});

describe("guard_hit scoring", () => {
  it("adds nothing for normal browsing", async () => {
    let r;
    for (let i = 0; i < 10; i++) r = await guard("calm", `demo:d${i % 3}`);
    expect(r!.score).toBe(0);
    expect(r!.pages).toBe(10);
  });
  it("adds 40 once when the per-minute limit is crossed, and 60 more at triple", async () => {
    let r;
    for (let i = 0; i < 61; i++) r = await guard("fast", "demo:a");
    expect(r!.score).toBe(40);
    for (let i = 0; i < 20; i++) r = await guard("fast", "demo:a");
    expect(r!.score).toBe(40); // not 40 per request
    for (let i = 0; i < 100; i++) r = await guard("fast", "demo:a");
    expect(r!.score).toBe(100); // 40 + 60 at more than 180
  });
  it("counts distinct items, not repeats", async () => {
    let r;
    for (let i = 0; i < 40; i++) r = await guard("reader", "demo:same");
    expect(r!.distinct_min).toBe(1);
    for (let i = 0; i < 16; i++) r = await guard("walker", `demo:d${i}`);
    expect(r!.distinct_min).toBe(16);
    expect(r!.score).toBe(40);
  });
  it("flags many distinct items over 10 minutes even when spread out", async () => {
    let r;
    for (let i = 0; i < 41; i++) r = await guard("slow", `w:s${i}`, 0, at(Math.floor(i / 10), 10 + (i % 10)));
    expect(r!.distinct_10m).toBe(41);
    expect(r!.score).toBe(60); // never more than 15 in one minute, but 41 in ten
  });
  it("adds caller points on every call and isolates addresses", async () => {
    await guard("ua", null, 50);
    const r = await guard("ua", null, 50);
    expect(r!.score).toBe(100);
    expect((await guard("neighbour", null))!.score).toBe(0);
  });
  it("adds weak hints once per 10 minutes, never request by request", async () => {
    let r;
    for (let i = 0; i < 30; i++) r = await guard("weak", `demo:d${i % 2}`, 0, T0, 10);
    expect(r!.score).toBe(10);
    r = await guard("weak", "demo:a", 0, at(5, 0), 10);
    expect(r!.score).toBe(10); // same 10-minute window: still once
    r = await guard("weak", "demo:a", 0, at(11, 0), 10);
    expect(r!.score).toBe(10); // a new window starts from zero and trips once again
  });
  it("forgets the per-minute counts in the next minute but keeps the score for 10 minutes", async () => {
    for (let i = 0; i < 61; i++) await guard("later", "demo:a", 0, at(60, 10));
    const r = await guard("later", "demo:a", 0, at(61, 10));
    expect(r!.pages).toBe(1);
    expect(r!.score).toBe(40);
  });
});

describe("block_ip", () => {
  it("blocks, and only extends an active block", async () => {
    const a = await one<{ block_ip: string }>("select block_ip('203.0.113.7','auto','test',10,100,null)");
    const b = await one<{ block_ip: string }>("select block_ip('203.0.113.7','auto','again',60,100,null)");
    expect(b!.block_ip).toBe(a!.block_ip);
    const rows = (await db.query<{ n: number; mins: number }>("select count(*)::int n, round(extract(epoch from (max(expires_at) - now())) / 60)::int mins from ip_blocks where ip = '203.0.113.7'")).rows[0];
    expect(rows!.n).toBe(1);
    expect(rows!.mins).toBeGreaterThan(55); // the longer one won
  });
  it("never auto-blocks an allow-listed address, but an owner can block anything", async () => {
    await db.query("insert into ip_allow (ip, note) values ('198.51.100.9', 'office')");
    expect((await one<{ block_ip: string | null }>("select block_ip('198.51.100.9','auto','x',60)"))!.block_ip).toBeNull();
    expect((await one<{ block_ip: string | null }>("select block_ip('198.51.100.9','admin','x',60)"))!.block_ip).not.toBeNull();
  });
  it("replaces an expired block instead of colliding with it", async () => {
    await db.query("insert into ip_blocks (ip, source, reason, expires_at) values ('192.0.2.50','auto','old', now() - interval '1 hour')");
    const v = await one<{ block_ip: string }>("select block_ip('192.0.2.50','auto','new',30)");
    const rows = (await db.query<{ released: boolean }>("select released_at is not null as released from ip_blocks where ip = '192.0.2.50' order by created_at")).rows;
    expect(v!.block_ip).toBeTruthy();
    expect(rows.map((r) => r.released)).toEqual([true, false]);
  });
  it("supports a permanent block (no expiry)", async () => {
    await db.query("select block_ip('192.0.2.99','admin','forever',null)");
    expect((await one<{ e: string | null }>("select expires_at e from ip_blocks where ip = '192.0.2.99'"))!.e).toBeNull();
  });
});

describe("retention", () => {
  it("prunes old events and counters, keeps recent ones", async () => {
    await db.query("update security_settings set event_retention_days = 30");
    await db.query("insert into security_events (type, severity, created_at) values ('old','low', now() - interval '31 days'), ('new','low', now() - interval '1 day')");
    await db.query("insert into rate_counters (key, window_start, count) values ('stale', now() - interval '5 hours', 1), ('fresh', now(), 1)");
    await db.query("select security_prune()");
    const events = (await db.query<{ type: string }>("select type from security_events order by type")).rows.map((r) => r.type);
    expect(events).toEqual(["new"]);
    expect((await db.query("select 1 from rate_counters where key = 'stale'")).rows).toHaveLength(0);
    expect((await db.query("select 1 from rate_counters where key = 'fresh'")).rows).toHaveLength(1);
  });
});

describe("access control", () => {
  const tables = ["security_settings", "rate_counters", "scrape_seen", "ip_blocks", "ip_allow", "security_events"];
  it("has row level security on and no privileges for the REST roles", async () => {
    for (const t of tables) {
      expect((await one<{ on: boolean }>("select relrowsecurity as on from pg_class where oid = $1::regclass", [`public.${t}`]))!.on, `${t} RLS`).toBe(true);
      for (const role of ["anon", "authenticated"]) {
        for (const priv of ["select", "insert", "update", "delete"]) {
          expect((await one<{ ok: boolean }>("select has_table_privilege($1, $2, $3) as ok", [role, `public.${t}`, priv]))!.ok, `${role} ${priv} ${t}`).toBe(false);
        }
      }
    }
    expect((await db.query("select 1 from pg_policies where schemaname = 'public' and tablename = any($1)", [tables])).rows).toHaveLength(0);
  });
  it("lets the REST roles call none of the functions", async () => {
    const fns = ["security_sweep()", "rate_hit(text,int,int,timestamptz)", "signal_once(text,timestamptz)", "guard_hit(text,text,int,int,int,int,int,timestamptz)", "block_ip(text,text,text,int,int,uuid)", "security_prune()"];
    for (const f of fns) for (const role of ["anon", "authenticated"]) {
      expect((await one<{ ok: boolean }>("select has_function_privilege($1, $2, 'execute') as ok", [role, `public.${f}`]))!.ok, `${role} ${f}`).toBe(false);
    }
  });
  it("refuses settings that would block before throttling", async () => {
    await expect(db.query("update security_settings set throttle_score = 90, block_score = 50")).rejects.toThrow();
  });
});

describe("rollback", () => {
  it("removes everything and the migration can be applied again", async () => {
    const d = await freshDb();
    await d.exec(rollbackSql());
    const left = await d.query("select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname in ('security_settings','rate_counters','scrape_seen','ip_blocks','ip_allow','security_events')");
    expect(left.rows).toHaveLength(0);
    const fns = await d.query("select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('rate_hit','guard_hit','block_ip','signal_once','security_sweep','security_prune')");
    expect(fns.rows).toHaveLength(0);
    await d.exec(migrationSql());
    expect((await d.query("select 1 from security_settings")).rows).toHaveLength(1);
    await d.close();
  });
});
