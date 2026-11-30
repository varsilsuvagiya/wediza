import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/** New unguessable token for customer links (inquiry form, preview, guest). 32 bytes → 43 chars base64url. */
export function generateToken(): { token: string; hash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, hash: hashToken(token) };
}

/** SHA-256 hex. Only the hash is stored in the database. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

/** Rejects obviously malformed tokens before any database lookup. */
export function isWellFormedToken(token: unknown): token is string {
  return typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);
}

/** Short-lived signed value (e.g. print URLs, password-unlock cookies). Format: payload.expiry.signature */
export function sign(payload: string, secret: string, ttlSeconds: number, now = Date.now()): string {
  const exp = Math.floor(now / 1000) + ttlSeconds;
  const body = `${Buffer.from(payload).toString("base64url")}.${exp}`;
  const sig = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verify(value: string, secret: string, now = Date.now()): string | null {
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [p, exp, sig] = parts;
  const expected = createHmac("sha256", secret).update(`${p}.${exp}`).digest();
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  if (Number(exp) < Math.floor(now / 1000)) return null;
  return Buffer.from(p, "base64url").toString();
}
