import dns from "node:dns/promises";

/**
 * A User-Agent saying "Googlebot" proves nothing, anyone can send it. Google and Bing document the check: reverse-DNS the
 * address, require a Google/Bing hostname, then resolve that hostname forward and expect the same address.
 */
type Deps = { reverse: (ip: string) => Promise<string[]>; lookup: (host: string) => Promise<{ address: string }[]> };
const real: Deps = { reverse: (ip) => dns.reverse(ip), lookup: (h) => dns.lookup(h, { all: true }) };

const SUFFIXES = [".googlebot.com", ".google.com", ".googleusercontent.com", ".search.msn.com"];
const cache = new Map<string, { ok: boolean; at: number }>();

const within = <T>(p: Promise<T>, ms: number) =>
  Promise.race([p, new Promise<never>((_, rej) => { const t = setTimeout(() => rej(new Error("dns timeout")), ms); t.unref?.(); })]);

export async function isVerifiedSearchCrawler(ip: string, deps: Deps = real, now = Date.now()): Promise<boolean> {
  const hit = cache.get(ip);
  if (hit && now - hit.at < (hit.ok ? 86_400_000 : 600_000)) return hit.ok;
  let ok = false;
  try {
    for (const host of await within(deps.reverse(ip), 1000)) {
      if (!SUFFIXES.some((s) => host.toLowerCase().endsWith(s))) continue;
      const forward = await within(deps.lookup(host), 1000);
      if (forward.some((a) => a.address === ip)) { ok = true; break; }
    }
  } catch {
    ok = false;
  }
  if (cache.size > 500) cache.clear();
  cache.set(ip, { ok, at: now });
  return ok;
}

export function __clearCrawlerCache() { cache.clear(); }
