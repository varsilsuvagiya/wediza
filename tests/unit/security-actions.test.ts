import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { freshDb, sqlAdapter } from "../helpers/pglite";

const state = { sql: null as unknown as ReturnType<typeof sqlAdapter>, admin: null as null | { userId: string; role: string }, ownIp: null as string | null };
const OWNER = { userId: "11111111-1111-4111-8111-111111111111", role: "owner" };

vi.mock("@/lib/db/sql", () => ({ sql: (...a: unknown[]) => (state.sql as (...a: unknown[]) => unknown)(...a), dbError: (e: unknown) => String(e) }));
vi.mock("@/lib/auth", () => ({ getAdmin: async () => (state.admin ? { ...state.admin, email: "o@x.in", displayName: "Owner" } : null) }));
vi.mock("@/lib/request", () => ({ clientIp: async () => state.ownIp }));
vi.mock("@/lib/log", () => ({ withLogging: (_n: string, fn: unknown) => fn, log: { info() {}, warn() {}, error() {} } }));
vi.mock("@/lib/audit", () => ({ audit: async () => {} }));
vi.mock("server-only", () => ({}));

const { __setSecuritySql } = await import("@/lib/security/db");
const { __clearEventDedupe } = await import("@/lib/security/events");
const { getLists, invalidateLists, isBlocked } = await import("@/lib/security/lists");
const actions = await import("@/features/security/actions");

let db: PGlite;
beforeAll(async () => {
  db = await freshDb();
  state.sql = sqlAdapter(db);
  __setSecuritySql(state.sql as never);
}, 120_000);
afterAll(async () => {
  __setSecuritySql(null);
  await db.close();
});
beforeEach(async () => {
  await db.exec("truncate ip_blocks, ip_allow, security_events");
  state.admin = OWNER;
  state.ownIp = "203.0.113.200";
  invalidateLists();
  __clearEventDedupe();
});

const blockRows = async () => (await db.query<{ ip: string; source: string; created_by: string | null; released_at: string | null }>("select ip, source, created_by, released_at from ip_blocks")).rows;
const trail = async () => (await db.query<{ type: string; action: string; session_ref: string }>("select type, action, session_ref from security_events order by created_at")).rows;

describe("owner-only", () => {
  it("refuses signed-out and non-owner callers without writing anything", async () => {
    const calls = [
      () => actions.blockIpAction({ ip: "192.0.2.1", minutes: 60, reason: "x" }),
      () => actions.unblockIpAction("22222222-2222-4222-8222-222222222222"),
      () => actions.allowIpAction({ ip: "192.0.2.1" }),
      () => actions.removeAllowAction("192.0.2.1"),
      () => actions.reviewEventAction("22222222-2222-4222-8222-222222222222", { falsePositive: true }),
      () => actions.saveGuardSettingsAction({ guardEnabled: false }),
    ];
    for (const role of [null, { userId: OWNER.userId, role: "staff" }]) {
      state.admin = role;
      for (const call of calls) expect(await call()).toHaveProperty("error");
    }
    expect(await blockRows()).toHaveLength(0);
    expect((await db.query("select 1 from ip_allow")).rows).toHaveLength(0);
    expect((await db.query("select guard_enabled from security_settings")).rows[0]).toMatchObject({ guard_enabled: true });
    expect(await trail()).toHaveLength(0);
  });
});

describe("blocking", () => {
  it("blocks an address for a while, takes effect on this instance at once, and leaves a trail", async () => {
    expect(await actions.blockIpAction({ ip: " 192.0.2.10 ", minutes: 120, reason: "Copying designs" })).toEqual({ ok: true });
    expect(await blockRows()).toEqual([{ ip: "192.0.2.10", source: "admin", created_by: OWNER.userId, released_at: null }]);
    expect(isBlocked(await getLists(), "192.0.2.10")).toBe(true);
    expect(await trail()).toEqual([{ type: "admin_action", action: "ip_block", session_ref: OWNER.userId }]);
  });
  it("blocks a whole IPv6 /64 and can block with no end date", async () => {
    expect(await actions.blockIpAction({ ip: "2001:db8:1:2::77", minutes: null, reason: "Bot farm" })).toEqual({ ok: true });
    expect((await blockRows())[0].ip).toBe("2001:db8:1:2::/64");
    expect((await db.query<{ expires_at: string | null }>("select expires_at from ip_blocks")).rows[0].expires_at).toBeNull();
  });
  it("rejects bad input", async () => {
    for (const input of [{ ip: "nope", minutes: 5, reason: "x" }, { ip: "192.0.2.1", minutes: 0, reason: "x" }, { ip: "192.0.2.1", minutes: 5, reason: "  " }, { ip: "192.0.2.1", minutes: 99999999, reason: "x" }, null]) {
      expect(await actions.blockIpAction(input)).toHaveProperty("error");
    }
    expect(await blockRows()).toHaveLength(0);
  });
  it("will not let the owner block their own address", async () => {
    state.ownIp = "203.0.113.200";
    expect(await actions.blockIpAction({ ip: "203.0.113.200", minutes: 60, reason: "oops" })).toEqual({ error: expect.stringContaining("your own address") });
    expect(await blockRows()).toHaveLength(0);
  });
  it("will not block an allow-listed address", async () => {
    await actions.allowIpAction({ ip: "192.0.2.50", note: "studio" });
    expect(await actions.blockIpAction({ ip: "192.0.2.50", minutes: 60, reason: "x" })).toEqual({ error: expect.stringContaining("allow list") });
  });
  it("lifts a block", async () => {
    await actions.blockIpAction({ ip: "192.0.2.11", minutes: 60, reason: "x" });
    const [{ id }] = (await db.query<{ id: string }>("select id from ip_blocks")).rows;
    expect(await actions.unblockIpAction(id)).toEqual({ ok: true });
    expect((await blockRows())[0].released_at).not.toBeNull();
    expect(isBlocked(await getLists(), "192.0.2.11")).toBe(false);
    expect(await actions.unblockIpAction(id)).toEqual({ error: "That block is already lifted." });
    expect((await trail()).map((t) => t.action)).toEqual(["ip_block", "ip_unblock"]);
  });
});

describe("allow list and false positives", () => {
  it("allow-listing lifts an active block and removing the entry restores normal rules", async () => {
    await actions.blockIpAction({ ip: "192.0.2.20", minutes: 60, reason: "x" });
    expect(await actions.allowIpAction({ ip: "192.0.2.20", note: "Customer's office" })).toEqual({ ok: true });
    expect((await blockRows())[0].released_at).not.toBeNull();
    expect((await getLists()).allow.has("192.0.2.20")).toBe(true);
    expect(await actions.removeAllowAction("192.0.2.20")).toEqual({ ok: true });
    expect((await getLists()).allow.has("192.0.2.20")).toBe(false);
  });
  it("marks a detection as a false positive and can clear the address in one step", async () => {
    await db.query("insert into ip_blocks (ip, source, reason) values ('192.0.2.30', 'auto', 'score 100')");
    const [{ id }] = (await db.query<{ id: string }>("insert into security_events (type, severity, ip) values ('ip_blocked', 'high', '192.0.2.30') returning id")).rows;
    expect(await actions.reviewEventAction(id, { falsePositive: true, allowAddress: true })).toEqual({ ok: true });
    const e = (await db.query<{ false_positive: boolean; reviewed_by: string }>("select false_positive, reviewed_by from security_events where id = $1", [id])).rows[0];
    expect(e).toEqual({ false_positive: true, reviewed_by: OWNER.userId });
    expect((await blockRows())[0].released_at).not.toBeNull();
    expect((await db.query("select 1 from ip_allow where ip = '192.0.2.30'")).rows).toHaveLength(1);
  });
  it("only marks the event when asked not to touch the address", async () => {
    await db.query("insert into ip_blocks (ip, source, reason) values ('192.0.2.31', 'auto', 'score 100')");
    const [{ id }] = (await db.query<{ id: string }>("insert into security_events (type, severity, ip) values ('ip_blocked', 'high', '192.0.2.31') returning id")).rows;
    await actions.reviewEventAction(id, { falsePositive: true });
    expect((await blockRows())[0].released_at).toBeNull();
  });
  it("reports an unknown event", async () => {
    expect(await actions.reviewEventAction("33333333-3333-4333-8333-333333333333", { falsePositive: true })).toEqual({ error: "Event not found." });
  });
});

describe("settings", () => {
  const ok = { guardEnabled: true, pagesPerMinute: 90, distinctPerMinute: 20, distinctPer10Min: 50, artDeniedPer10Min: 20, throttleScore: 60, blockScore: 120, blockMinutes: 30, eventRetentionDays: 60 };
  it("saves valid settings and applies them", async () => {
    expect(await actions.saveGuardSettingsAction(ok)).toEqual({ ok: true });
    expect((await getLists()).settings).toMatchObject({ pagesPerMinute: 90, blockScore: 120, blockMinutes: 30 });
    expect((await db.query<{ updated_by: string }>("select updated_by from security_settings")).rows[0].updated_by).toBe(OWNER.userId);
    expect((await trail()).map((t) => t.action)).toContain("settings");
  });
  it("rejects out-of-range values and a block score below the throttle score", async () => {
    expect(await actions.saveGuardSettingsAction({ ...ok, pagesPerMinute: 1 })).toHaveProperty("error");
    expect(await actions.saveGuardSettingsAction({ ...ok, blockMinutes: 0 })).toHaveProperty("error");
    expect(await actions.saveGuardSettingsAction({ ...ok, throttleScore: 90, blockScore: 50 })).toEqual({ error: "The block score must not be lower than the throttle score." });
    expect(await actions.saveGuardSettingsAction({ ...ok, guardEnabled: "yes" })).toHaveProperty("error");
  });
});
