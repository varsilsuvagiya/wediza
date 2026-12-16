import { createHmac } from "node:crypto";
import { isIP } from "node:net";

/** Client address. On Vercel the platform sets x-real-ip / x-forwarded-for itself; elsewhere x-forwarded-for comes first. */
export function clientIpFrom(h: Headers): string | null {
  const real = h.get("x-real-ip")?.trim();
  const fwd = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const raw = process.env.VERCEL ? (real || fwd) : (fwd || real);
  return raw && isIP(raw) ? raw : null;
}

function expandV6(ip: string): string[] | null {
  const [head, tail] = ip.split("::");
  const a = head ? head.split(":") : [];
  const b = tail ? tail.split(":") : [];
  if (ip.includes("::") ? a.length + b.length > 7 : a.length !== 8) return null;
  const parts = ip.includes("::") ? [...a, ...Array(8 - a.length - b.length).fill("0"), ...b] : a;
  return parts.map((p) => p.toLowerCase().replace(/^0+(?=.)/, ""));
}

/**
 * The unit that is counted and blocked: an IPv4 address, or an IPv6 /64 (one customer line can use billions of
 * addresses inside it, so a single address would be trivial to rotate). IPv4-mapped IPv6 maps back to IPv4.
 */
export function ipKey(ip: string): string | null {
  if (isIP(ip) === 4) return ip;
  if (isIP(ip) !== 6) return null;
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped) return mapped[1];
  const parts = expandV6(ip);
  return parts ? `${parts.slice(0, 4).join(":")}::/64` : null;
}

/** Keyed hash for counters, so the shared tables never hold a readable address, e-mail or token. */
export function hashKey(value: string): string {
  return createHmac("sha256", process.env.TOKEN_SECRET || "wediza-dev-only").update(value).digest("hex").slice(0, 32);
}
