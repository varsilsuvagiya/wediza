import type { PGlite } from "@electric-sql/pglite";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { rateLimit } from "@/lib/ratelimit-core";
import { __setSecuritySql } from "@/lib/security/db";
import { __clearEventDedupe, recordSecurityEvent } from "@/lib/security/events";
import { artBlocked, guard, itemFor, recordArtDenied } from "@/lib/security/guard";
import { invalidateLists } from "@/lib/security/lists";
import { freshDb, sqlAdapter } from "../helpers/pglite";

let db: PGlite;
const BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const WHATSAPP = "WhatsApp/2.24.1 A";
let ipSeq = 0;
const freshIp = () => `198.51.100.${++ipSeq}`;

beforeAll(async () => {
  // The second half of the minute keeps one test from straddling a counting window.
  const sec = new Date().getSeconds();
  if (sec >= 50) await new Promise((r) => setTimeout(r, (61 - sec) * 1000));
  db = await freshDb();
  __setSecuritySql(sqlAdapter(db) as never);
}, 120_000);
afterAll(async () => {
  __setSecuritySql(null);
  await db.close();
});
beforeEach(async () => {
  await db.exec("truncate rate_counters, scrape_seen, ip_blocks, ip_allow, security_events");
  invalidateLists();
  __clearEventDedupe();
  delete process.env.SCRAPE_GUARD;
});

const pending: Promise<unknown>[] = [];
const ctx = (extra: Record<string, unknown> = {}) => ({ requestId: "req-1", waitUntil: (p: Promise<unknown>) => void pending.push(p), ...extra });
const flush = async () => void (await Promise.all(pending.splice(0)));
const req = (path: string, o: { ip?: string; ua?: string | null; browser?: boolean; host?: string } = {}) => {
  const headers = new Headers({ "x-forwarded-for": o.ip ?? freshIp() });
  if (o.ua !== null) headers.set("user-agent", o.ua ?? BROWSER);
  if (o.browser !== false) { headers.set("accept-language", "en-IN"); headers.set("sec-fetch-mode", "navigate"); }
  return new NextRequest(`http://localhost${path}`, { headers });
};
const events = async () => (await db.query<Record<string, unknown>>("select * from security_events order by created_at")).rows;
const blocks = async () => (await db.query<{ ip: string; source: string }>("select ip, source from ip_blocks where released_at is null")).rows;

describe("paths and items", () => {
  it("names what an address is looking at, hashing preview links", () => {
    expect(itemFor("/demo/Palace")).toBe("demo:palace");
    expect(itemFor("/w/rahul-weds-priya/rsvp")).toBe("w:rahul-weds-priya");
    expect(itemFor("/p/abc")).toMatch(/^p:[0-9a-f]{12}$/);
    expect(itemFor("/p/abc")).not.toContain("abc");
    expect(itemFor("/pricing")).toBeNull();
    expect(itemFor("/", "rahul-weds-priya")).toBe("w:rahul-weds-priya");
  });
});

describe("normal visitors are left alone", () => {
  it("never touches marketing pages, admin, webhooks or cron, even from a blocked address", async () => {
    const ip = freshIp();
    await db.query("insert into ip_blocks (ip, source, reason) values ($1, 'admin', 'test')", [ip]);
    for (const path of ["/", "/pricing", "/gu/designs", "/admin/login", "/admin/projects", "/api/webhooks/razorpay", "/api/cron/daily"]) {
      expect(await guard(req(path, { ip }), ctx()), path).toBeNull();
    }
  });
  it("lets a person browse 12 designs in a minute", async () => {
    const ip = freshIp();
    for (let i = 0; i < 12; i++) expect(await guard(req(`/demo/design${i}`, { ip }), ctx())).toBeNull();
    expect(await blocks()).toHaveLength(0);
  });
  it("lets a browser without language headers browse (weak hint, once)", async () => {
    const ip = freshIp();
    for (let i = 0; i < 25; i++) expect(await guard(req(`/demo/design${i % 4}`, { ip, browser: false }), ctx())).toBeNull();
  });
  it("is switched off by SCRAPE_GUARD=off", async () => {
    process.env.SCRAPE_GUARD = "off";
    expect(await guard(req("/demo/palace", { ua: "curl/8.0" }), ctx())).toBeNull();
  });
});

describe("scrapers", () => {
  it("refuses a scripted client and blocks it on repeat", async () => {
    const ip = freshIp();
    const first = await guard(req("/demo/palace", { ip, ua: "curl/8.4.0" }), ctx());
    expect(first?.status).toBe(403);
    expect(await blocks()).toHaveLength(0);
    const second = await guard(req("/demo/palace", { ip, ua: "python-requests/2.31" }), ctx());
    expect(second?.status).toBe(403);
    expect(await blocks()).toEqual([{ ip, source: "auto" }]);
    await flush();
    expect((await events()).map((e) => e.type)).toEqual(["scraper_ua", "ip_blocked"]);
  });
  it("refuses an empty User-Agent and AI crawlers", async () => {
    expect((await guard(req("/w/some-wedding", { ua: null }), ctx()))?.status).toBe(403);
    expect((await guard(req("/demo/palace", { ua: "Mozilla/5.0 (compatible; GPTBot/1.1; +https://openai.com/gptbot)" }), ctx()))?.status).toBe(403);
    expect((await guard(req("/demo/palace", { ua: "Mozilla/5.0 HeadlessChrome/120" }), ctx()))?.status).toBe(403);
  });
  it("throttles a burst, then blocks sustained hammering", async () => {
    const ip = freshIp();
    for (let i = 1; i <= 60; i++) expect(await guard(req("/demo/palace", { ip }), ctx()), `request ${i}`).toBeNull();
    const over = await guard(req("/demo/palace", { ip }), ctx());
    expect(over?.status).toBe(429);
    expect(over?.headers.get("retry-after")).toBe("60");
    let last = over;
    for (let i = 62; i <= 181; i++) last = await guard(req("/demo/palace", { ip }), ctx());
    expect(last?.status).toBe(403);
    expect(await blocks()).toEqual([{ ip, source: "auto" }]);
    expect((await guard(req("/demo/palace", { ip }), ctx()))?.status).toBe(403); // now served from the block list
  });
  it("blocks someone walking through every design or wedding site", async () => {
    const ip = freshIp();
    for (let i = 1; i <= 15; i++) expect(await guard(req(`/demo/d${i}`, { ip }), ctx())).toBeNull();
    for (let i = 16; i <= 40; i++) expect(await guard(req(`/demo/d${i}`, { ip }), ctx()), `design ${i}`).toBeNull(); // score 40: below the throttle line
    const r = await guard(req("/demo/d41", { ip }), ctx());
    expect(r?.status).toBe(403);
    expect((await blocks()).map((b) => b.ip)).toEqual([ip]);
    await flush();
    const e = (await events()).find((x) => x.type === "ip_blocked")!;
    expect(String(e.reason)).toMatch(/41 in 10 min/);
  });
  it("counts wedding-site subdomains as their own items", async () => {
    const ip = freshIp();
    for (let i = 1; i <= 41; i++) await guard(req("/", { ip }), ctx({ subdomain: `couple-${i}` }));
    expect((await blocks()).map((b) => b.ip)).toEqual([ip]);
  });
  it("treats an IPv6 /64 as one visitor", async () => {
    let last;
    for (let i = 0; i < 3; i++) last = await guard(req("/demo/palace", { ip: `2001:db8:1:2:${i}::1`, ua: "curl/8" }), ctx());
    expect(last?.status).toBe(403);
    expect((await blocks()).map((b) => b.ip)).toEqual(["2001:db8:1:2::/64"]);
  });
});

describe("search engines and link previews", () => {
  it("passes a verified Googlebot at any speed and never scores it", async () => {
    const ip = freshIp();
    for (let i = 0; i < 200; i++) expect(await guard(req(`/demo/d${i}`, { ip, ua: GOOGLEBOT }), ctx({ verifyCrawler: async () => true }))).toBeNull();
    expect(await blocks()).toHaveLength(0);
  });
  it("gives a fake Googlebot no free pass, but does not block it for one visit", async () => {
    const ip = freshIp();
    expect(await guard(req("/demo/palace", { ip, ua: GOOGLEBOT }), ctx({ verifyCrawler: async () => false }))).toBeNull();
    let r;
    for (let i = 0; i < 61; i++) r = await guard(req("/demo/palace", { ip, ua: GOOGLEBOT }), ctx({ verifyCrawler: async () => false }));
    expect(r?.status).toBe(429);
  });
  it("serves WhatsApp and Facebook link previews", async () => {
    for (const ua of [WHATSAPP, "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)", "Twitterbot/1.0", "TelegramBot (like TwitterBot)"]) {
      const ip = freshIp();
      for (let i = 0; i < 8; i++) expect(await guard(req("/w/some-wedding", { ip, ua, browser: false }), ctx()), ua).toBeNull();
    }
  });
});

describe("allow list, block list and events", () => {
  it("never limits an allow-listed address and never auto-blocks it", async () => {
    const ip = freshIp();
    await db.query("insert into ip_allow (ip, note) values ($1, 'studio')", [ip]);
    for (let i = 0; i < 80; i++) expect(await guard(req("/demo/palace", { ip, ua: "curl/8" }), ctx())).toBeNull();
    expect(await blocks()).toHaveLength(0);
  });
  it("refuses an address on the block list and records why", async () => {
    const ip = freshIp();
    await db.query("insert into ip_blocks (ip, source, reason) values ($1, 'admin', 'copying designs')", [ip]);
    expect((await guard(req("/demo/palace", { ip }), ctx()))?.status).toBe(403);
    expect((await guard(req("/f/sometoken", { ip }), ctx()))?.status).toBe(403);
    await flush();
    expect((await events())[0]).toMatchObject({ type: "blocked_request", severity: "low", action: "403" });
  });
  it("stops refusing once a block has expired", async () => {
    const ip = freshIp();
    await db.query("insert into ip_blocks (ip, source, reason, expires_at) values ($1, 'auto', 'old', now() - interval '1 minute')", [ip]);
    expect(await guard(req("/demo/palace", { ip }), ctx())).toBeNull();
  });
  it("stores a complete event for every throttle", async () => {
    const ip = freshIp();
    for (let i = 0; i < 61; i++) await guard(req("/demo/palace", { ip }), ctx());
    await flush();
    const [e] = await events();
    expect(e).toMatchObject({ type: "rate_limited", severity: "medium", request_id: "req-1", ip, endpoint: "/demo/palace", design_key: "demo:palace", action: "429" });
    expect(e.ip_hash).toMatch(/^[0-9a-f]{32}$/);
    expect(String(e.user_agent)).toContain("Chrome");
    expect(String(e.reason)).toMatch(/requests\/min/);
    expect(Number(e.score)).toBeGreaterThanOrEqual(40);
    expect(e.created_at).toBeTruthy();
  });
  it("writes a flood of identical events once, and counts the repeats", async () => {
    const base = { type: "blocked_request", severity: "low" as const, reason: "x", action: "403", ip: "203.0.113.5" };
    for (let i = 0; i < 4; i++) await recordSecurityEvent(base, 1_000_000 + i * 1000);
    await recordSecurityEvent(base, 1_000_000 + 31_000);
    const rows = await events();
    expect(rows).toHaveLength(2);
    expect((rows[1].meta as { suppressedRepeats: number }).suppressedRepeats).toBe(3);
  });
});

describe("when the shared store is down", () => {
  it("fails open for visitors, still refuses scripts and still limits floods", async () => {
    __setSecuritySql((() => Promise.reject(new Error("db down"))) as never);
    try {
      const ip = freshIp();
      expect(await guard(req("/demo/palace", { ip }), ctx())).toBeNull();
      expect((await guard(req("/demo/palace", { ip: freshIp(), ua: "curl/8" }), ctx()))?.status).toBe(403);
      let r;
      for (let i = 0; i < 61; i++) r = await guard(req("/demo/palace", { ip }), ctx());
      expect(r?.status).toBe(429);
    } finally {
      __setSecuritySql(sqlAdapter(db) as never);
    }
  });
});

describe("shared rate limits", () => {
  it("counts in the database, hashing the key", async () => {
    const results = [];
    for (let i = 0; i < 4; i++) results.push((await rateLimit("login", "owner@example.com", 3, "15 m")).success);
    expect(results).toEqual([true, true, true, false]);
    const keys = (await db.query<{ key: string; count: number }>("select key, count from rate_counters where key like 'rl:login:%'")).rows;
    expect(keys).toHaveLength(1);
    expect(keys[0].count).toBe(4);
    expect(keys[0].key).not.toContain("owner");
  });
});

describe("protected artwork", () => {
  const artReq = (ip: string) => new Request("http://localhost/api/art/emerald/x.webp", { headers: { "x-forwarded-for": ip, "user-agent": BROWSER } });
  it("blocks an address that keeps probing file names, but not an allow-listed one", async () => {
    const ip = freshIp();
    for (let i = 0; i < 15; i++) await recordArtDenied(artReq(ip), "emerald", `guess-${i}.webp`);
    expect(await artBlocked(artReq(ip))).toBe(false);
    await recordArtDenied(artReq(ip), "emerald", "guess-16.webp");
    expect(await artBlocked(artReq(ip))).toBe(true);
    expect((await events()).map((e) => e.type)).toContain("ip_blocked");

    const friend = freshIp();
    await db.query("insert into ip_allow (ip) values ($1)", [friend]);
    invalidateLists();
    for (let i = 0; i < 30; i++) await recordArtDenied(artReq(friend), "emerald", `g${i}.webp`);
    expect(await artBlocked(artReq(friend))).toBe(false);
  });
});
