/**
 * Published-media rules, shared by the Cloudflare Worker (R2 binding) and the Next.js /media fallback (S3 API).
 * No imports and no platform APIs beyond Web Crypto, so both run exactly the same code.
 *
 * A request is served only if: the wedding's manifest exists in the published bucket (unpublishing deletes it, so access
 * ends at once), the asset is listed in that manifest, and for password-protected sites the request carries a valid
 * short-lived token. Everything else is the same plain 404, so nothing reveals what exists.
 */

export const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const MEDIA_TYPES = ["image/jpeg", "image/webp", "image/png", "audio/mpeg", "video/mp4"] as const;
const MAX_ASSET_BYTES = 200 * 1024 * 1024;
const MAX_ASSETS = 500;

export type Visibility = "public" | "unlisted" | "password";
export type ManifestAsset = { key: string; type: string; size: number };
export type Manifest = {
  v: 1; weddingId: string; slug: string; epoch: number; visibility: Visibility;
  /** Seconds since 1970. After this the site's hosting term is over and nothing is served (the page itself shows "unavailable"). */
  expiresAt?: number;
  assets: Record<string, ManifestAsset>;
};

/** The manifest, validated to the letter; null if it is missing, for another slug, or malformed. */
export function parseManifest(raw: unknown, slug: string): Manifest | null {
  if (!raw || typeof raw !== "object") return null;
  const m = raw as Record<string, unknown>;
  if (m.v !== 1 || m.slug !== slug || typeof m.weddingId !== "string" || !UUID.test(m.weddingId)) return null;
  if (!Number.isInteger(m.epoch) || (m.epoch as number) < 0) return null;
  if (m.visibility !== "public" && m.visibility !== "unlisted" && m.visibility !== "password") return null;
  if (m.expiresAt !== undefined && (!Number.isInteger(m.expiresAt) || (m.expiresAt as number) < 0)) return null;
  if (!m.assets || typeof m.assets !== "object" || Array.isArray(m.assets)) return null;
  const entries = Object.entries(m.assets as Record<string, unknown>);
  if (entries.length > MAX_ASSETS) return null;
  const prefix = `published/${m.weddingId}/`;
  const assets: Record<string, ManifestAsset> = Object.create(null);
  for (const [id, a] of entries) {
    if (!NAME.test(id) || id.length > 80 || !a || typeof a !== "object") return null;
    const { key, type, size } = a as Record<string, unknown>;
    if (typeof key !== "string" || !key.startsWith(prefix) || !/^[A-Za-z0-9._\-/]+$/.test(key) || key.includes("..") || key.includes("//")) return null;
    if (typeof type !== "string" || !(MEDIA_TYPES as readonly string[]).includes(type)) return null;
    if (!Number.isInteger(size) || (size as number) < 1 || (size as number) > MAX_ASSET_BYTES) return null;
    assets[id] = { key, type, size: size as number };
  }
  return { v: 1, weddingId: m.weddingId, slug, epoch: m.epoch as number, visibility: m.visibility, ...(m.expiresAt !== undefined ? { expiresAt: m.expiresAt as number } : {}), assets };
}

// ───────────── access token for password-protected sites ─────────────

const enc = new TextEncoder();
const b64url = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
const hmacKey = (secret: string, usage: "sign" | "verify") => crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [usage]);

/** `<expiry seconds>.<signature>`: valid for one slug until the expiry. Minted by the Next.js page after the visitor unlocked the site. */
export async function signMediaToken(secret: string, slug: string, expiresAtSec: number): Promise<string> {
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret, "sign"), enc.encode(`media:${slug}:${expiresAtSec}`));
  return `${expiresAtSec}.${b64url(sig)}`;
}

export async function verifyMediaToken(secret: string | undefined, slug: string, token: string | null | undefined, nowSec: number): Promise<boolean> {
  if (!secret || !token) return false;
  const [exp, sig, extra] = token.split(".");
  const expiry = Number(exp);
  if (extra !== undefined || !sig || !Number.isInteger(expiry) || expiry < nowSec || expiry > nowSec + 7 * 86_400) return false;
  try {
    return await crypto.subtle.verify("HMAC", await hmacKey(secret, "verify"), fromB64url(sig), enc.encode(`media:${slug}:${expiry}`));
  } catch {
    return false;
  }
}

// ───────────── ranges ─────────────

/** A single byte range, resolved against the size. "full" when there is no Range header; "invalid" when it cannot be satisfied. */
export function parseRange(header: string | null | undefined, size: number): { start: number; end: number } | "full" | "invalid" {
  if (!header) return "full";
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (m[1] === "" && m[2] === "")) return "invalid"; // multiple ranges and junk are refused
  let start: number;
  let end: number;
  if (m[1] === "") {
    const n = Number(m[2]);
    if (n === 0) return "invalid";
    start = Math.max(0, size - n);
    end = size - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1);
  }
  return start >= size || start > end ? "invalid" : { start, end };
}

// ───────────── the request ─────────────

export type MediaRequest = {
  method: string;
  slug: string;
  assetId: string;
  range?: string | null;
  ifNoneMatch?: string | null;
  token?: string | null;
  now?: number;
};
export type MediaObject = { body: ReadableStream<Uint8Array> | null };
export type MediaDeps = {
  /** The wedding's manifest JSON, or null when there is none. Throws on a storage failure. */
  manifest(slug: string): Promise<unknown | null>;
  /** The bytes of one object (optionally a range). null when missing. Throws on a storage failure. */
  object(key: string, range?: { offset: number; length: number }): Promise<MediaObject | null>;
  /** Shared secret for password-site tokens (the Worker secret MEDIA_SIGNING_SECRET). */
  signingSecret?: string;
};
export type MediaResult = { status: number; headers: Record<string, string>; body: ReadableStream<Uint8Array> | null };

const base = { "X-Content-Type-Options": "nosniff", "Cross-Origin-Resource-Policy": "cross-origin", "Referrer-Policy": "no-referrer" };
const notFound = (): MediaResult => ({ status: 404, headers: { ...base, "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }, body: null });

export async function handleMedia(req: MediaRequest, deps: MediaDeps): Promise<MediaResult> {
  if (req.method !== "GET" && req.method !== "HEAD") return { status: 405, headers: { ...base, Allow: "GET, HEAD", "Cache-Control": "no-store" }, body: null };
  if (!NAME.test(req.slug) || req.slug.length > 60 || !NAME.test(req.assetId) || req.assetId.length > 80) return notFound();

  let manifest: Manifest | null;
  try {
    manifest = parseManifest(await deps.manifest(req.slug), req.slug);
  } catch {
    return { status: 502, headers: { ...base, "Cache-Control": "no-store" }, body: null };
  }
  if (!manifest) return notFound(); // not published (or unpublished a moment ago)
  if (manifest.expiresAt !== undefined && Math.floor((req.now ?? Date.now()) / 1000) > manifest.expiresAt) return notFound(); // hosting term is over
  const asset = Object.hasOwn(manifest.assets, req.assetId) ? manifest.assets[req.assetId] : undefined;
  if (!asset) return notFound(); // not this wedding's asset, however the id was obtained

  const protectedSite = manifest.visibility === "password";
  if (protectedSite && !(await verifyMediaToken(deps.signingSecret, req.slug, req.token, Math.floor((req.now ?? Date.now()) / 1000)))) return notFound();

  const etag = `"${manifest.epoch}-${req.assetId}"`;
  const common = {
    ...base,
    "Content-Type": asset.type,
    "Content-Disposition": "inline",
    "Accept-Ranges": "bytes",
    ETag: etag,
    // Short cache: after unpublishing, copies already in a browser outlive the file for at most this long.
    "Cache-Control": protectedSite ? "private, max-age=60, must-revalidate" : "public, max-age=60, must-revalidate",
  };

  const inm = req.ifNoneMatch?.split(",").map((s) => s.trim().replace(/^W\//, ""));
  if (inm && (inm.includes(etag) || inm.includes("*"))) return { status: 304, headers: { ...base, ETag: etag, "Cache-Control": common["Cache-Control"] }, body: null };

  const range = parseRange(req.range, asset.size);
  if (range === "invalid") return { status: 416, headers: { ...base, "Content-Range": `bytes */${asset.size}`, "Cache-Control": "no-store" }, body: null };
  const partial = range !== "full";
  const length = partial ? range.end - range.start + 1 : asset.size;
  const headers: Record<string, string> = { ...common, "Content-Length": String(length), ...(partial ? { "Content-Range": `bytes ${range.start}-${range.end}/${asset.size}` } : {}) };
  const status = partial ? 206 : 200;
  if (req.method === "HEAD") return { status, headers, body: null }; // the manifest already knows size and type: no object read

  try {
    const obj = await deps.object(asset.key, partial ? { offset: range.start, length } : undefined);
    if (!obj?.body) return notFound();
    return { status, headers, body: obj.body };
  } catch {
    return { status: 502, headers: { ...base, "Cache-Control": "no-store" }, body: null };
  }
}
