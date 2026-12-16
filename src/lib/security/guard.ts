import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { classifyAgent, lacksBrowserSignals, SEARCH_UA } from "./agents";
import { isVerifiedSearchCrawler } from "./crawlers";
import { dbCall } from "./db";
import { recordSecurityEvent, type SecurityEventInput } from "./events";
import { clientIpFrom, hashKey, ipKey } from "./ip";
import { getLists, isBlocked, rememberBlock, type GuardSettings } from "./lists";
import { localRateLimit } from "../ratelimit-core";

/** Pages worth scraping: template samples, wedding sites, customer proofs. Scored, throttled and blocked. */
const SCORED = /^\/(demo|w|p)\//;
/** Everything token-gated or artwork-related: a blocked address is refused here (never on /admin, webhooks or cron). */
const PROTECTED = /^\/(demo|w|p|f|media)\/|^\/api\/(art|p|f)\//;

type Ctx = {
  requestId: string;
  waitUntil: (p: Promise<unknown>) => void;
  subdomain?: string | null;
  /** Test seam: how a claimed Google/Bing crawler is verified. */
  verifyCrawler?: (ip: string) => Promise<boolean>;
};

/** What an address is looking at, for the "how many different things" signal. Preview links are hashed, never stored raw. */
export function itemFor(pathname: string, subdomain?: string | null): string | null {
  if (subdomain) return `w:${subdomain}`;
  const m = /^\/(demo|w|p)\/([^/]+)/.exec(pathname);
  if (!m) return null;
  const id = decodeURIComponent(m[2]).toLowerCase();
  return m[1] === "p" ? `p:${createHash("sha256").update(id).digest("hex").slice(0, 12)}` : `${m[1]}:${id.slice(0, 80)}`;
}

const deny = (status: 403 | 429, retryAfter?: number) =>
  new NextResponse(status === 403 ? "Forbidden" : "Too many requests", {
    status,
    headers: { "Cache-Control": "no-store", ...(retryAfter ? { "Retry-After": String(retryAfter) } : {}) },
  });

async function autoBlock(key: string, reason: string, score: number, s: GuardSettings): Promise<boolean> {
  const row = await dbCall((sql) => sql`select block_ip(${key}, 'auto', ${reason}, ${s.blockMinutes}, ${score}, null) as id`);
  const id = (row as unknown as { id: string | null }[] | null)?.[0]?.id;
  if (id) rememberBlock(key, Date.now() + s.blockMinutes * 60_000);
  return !!id;
}

/**
 * The scraper guard for the proxy. Returns a refusal, or null to let the request through.
 *   1. allow-listed address: always through.  2. blocked address: 403.  3. count the request in the shared store and
 *   score it (rate, many different designs / weddings / previews, scripted or empty User-Agent).
 *   4. score at the throttle line: 429; at the block line: the address is blocked for a while.
 * Google and Bing are trusted only after reverse-DNS verification; link-preview bots are never treated as scrapers.
 * Every refusal is stored as a security event. If the shared store is down the in-memory limit still applies.
 */
export async function guard(request: NextRequest, ctx: Ctx): Promise<NextResponse | null> {
  if (process.env.SCRAPE_GUARD === "off") return null;
  const path = request.nextUrl.pathname;
  const scored = SCORED.test(path) || !!ctx.subdomain;
  if (!scored && !PROTECTED.test(path)) return null;

  const lists = await getLists();
  const s = lists.settings;
  if (!s.guardEnabled) return null;

  const ip = clientIpFrom(request.headers);
  const key = ip ? ipKey(ip) : null;
  if (key && lists.allow.has(key)) return null;

  const ua = request.headers.get("user-agent");
  const event = (e: Omit<SecurityEventInput, "requestId" | "ip" | "ipHash" | "endpoint" | "userAgent">) =>
    ctx.waitUntil(recordSecurityEvent({ ...e, requestId: ctx.requestId, ip: key, ipHash: key ? hashKey(key) : null, endpoint: path, userAgent: ua }));
  const design = itemFor(path, ctx.subdomain);

  if (key && isBlocked(lists, key)) {
    event({ type: "blocked_request", severity: "low", reason: "Address is on the block list", action: "403", designKey: design });
    return deny(403);
  }
  if (!scored) return null;

  let agent = classifyAgent(ua);
  let extra = 0; // every request: a scripted client is guilty each time
  let weak = 0; // once per 10 minutes: hints that must never add up request by request
  if (agent === "search") {
    if (key && ip && (await (ctx.verifyCrawler ?? isVerifiedSearchCrawler)(ip))) return null; // verified Google / Bing: not scored
    agent = "browser"; // claimed but unverified: an impersonator gets no free pass
    weak += 30;
  }
  if (agent === "scripted" || agent === "empty") extra += 50;
  else if (agent === "browser" && lacksBrowserSignals(request.headers)) weak += 10;

  const bucket = key ?? "unknown";
  const hash = hashKey(bucket);
  const row = await dbCall((sql) => sql`select * from guard_hit(${hash}, ${design}, ${s.pagesPerMinute}, ${s.distinctPerMinute}, ${s.distinctPer10Min}, ${extra}, ${weak})`);
  const r = (row as unknown as { pages: number; distinct_min: number; distinct_10m: number; score: number }[] | null)?.[0];

  let pages: number, score: number, why: string;
  if (r) {
    pages = Number(r.pages);
    score = Number(r.score);
    why = `${pages} requests/min, ${r.distinct_min} different items/min, ${r.distinct_10m} in 10 min, ${agent} client`;
  } else {
    // Shared store unavailable: this instance's own count still protects the site.
    const local = await localRateLimit("pages", bucket, s.pagesPerMinute, "1 m");
    pages = local.success ? 0 : s.pagesPerMinute + 1;
    score = local.success ? extra : Math.max(extra, s.throttleScore);
    why = `shared store unavailable; ${agent} client`;
  }
  const meta = { agent, pages, shared: !!r };

  if (key && score >= s.blockScore && (await autoBlock(key, `Scraper score ${score}: ${why}`, score, s))) {
    event({ type: "ip_blocked", severity: "high", reason: why, action: `blocked ${s.blockMinutes} min`, designKey: design, score, meta });
    return deny(403);
  }
  if (agent === "scripted" || agent === "empty") {
    event({ type: "scraper_ua", severity: "medium", reason: why, action: "403", designKey: design, score, meta });
    return deny(403);
  }
  if (pages > s.pagesPerMinute || score >= s.throttleScore) {
    event({ type: "rate_limited", severity: "medium", reason: why, action: "429", designKey: design, score, meta });
    return deny(429, 60);
  }
  return null;
}

/** For the artwork route (which the proxy never sees): is this address refused outright? */
export async function artBlocked(request: Request): Promise<boolean> {
  const lists = await getLists();
  const ip = clientIpFrom(request.headers);
  const key = ip ? ipKey(ip) : null;
  return !!key && lists.settings.guardEnabled && !lists.allow.has(key) && isBlocked(lists, key);
}

/**
 * A request for protected artwork was refused (no admin session, no renderer token, or a made-up path).
 * Someone probing file names collects these quickly: past the limit the address is blocked for a while.
 */
export async function recordArtDenied(request: Request, design: string, file: string, requestId?: string): Promise<void> {
  if (process.env.SCRAPE_GUARD === "off") return;
  const lists = await getLists();
  const s = lists.settings;
  const ip = clientIpFrom(request.headers);
  const key = ip ? ipKey(ip) : null;
  if (!s.guardEnabled || !key || lists.allow.has(key)) return;
  const hash = hashKey(key);
  const row = await dbCall((sql) => sql`select hits from rate_hit(${"art:" + hash}, 600)`);
  const hits = Number((row as unknown as { hits: number }[] | null)?.[0]?.hits ?? 0);
  const over = hits > s.artDeniedPer10Min;
  const blocked = over && (await autoBlock(key, `${hits} refused artwork requests in 10 minutes`, hits, s));
  await recordSecurityEvent({
    type: blocked ? "ip_blocked" : "art_denied", severity: blocked ? "high" : "medium", requestId, ip: key, ipHash: hash,
    endpoint: `/api/art/${design.slice(0, 40)}/${file.slice(0, 60)}`, userAgent: request.headers.get("user-agent"),
    designKey: design.slice(0, 40), reason: `${hits} refused artwork requests in 10 minutes`, action: blocked ? `blocked ${s.blockMinutes} min` : "404", score: hits,
  });
}

export { SEARCH_UA };
