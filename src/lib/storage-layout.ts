/**
 * Where each logical bucket lives. Pure (no imports), so it is shared by the app, the scripts and the tests.
 *
 *   STORAGE_LAYOUT=supabase (default)  logical bucket = physical bucket (today's behaviour, nothing changes)
 *   STORAGE_LAYOUT=r2                  two PRIVATE Cloudflare R2 buckets, no public URLs at all:
 *     R2_PRIVATE_BUCKET   (default wediza-private)    customer-private -> originals/   deliverables -> deliverables/   staging -> staging/
 *     R2_PUBLISHED_BUCKET (default wediza-published)  wedding-public   -> published/   state -> state/
 *
 * The database keeps the logical names, so rows written before the move still resolve.
 */
export const LOGICAL_BUCKETS = ["customer-private", "deliverables", "wedding-public", "studio-assets", "staging", "state"] as const;
export type LogicalBucket = (typeof LOGICAL_BUCKETS)[number];
export type Target = { Bucket: string; Key: string };
type Env = Record<string, string | undefined>;

export const isR2 = (env: Env = process.env) => env.STORAGE_LAYOUT === "r2";

/** Longest a signed link may live. R2 links are 5 minutes (owner decision); the legacy layout keeps its old hour. */
export const maxSignedSeconds = (env: Env = process.env) => (isR2(env) ? 300 : 3600);

/** A key made of plain path segments only: no traversal, no empty segments, no control characters. */
export function safeKey(path: string): string {
  if (!path || path.length > 900 || path.startsWith("/") || path.endsWith("/") || path.includes("\\") || /[\u0000-\u001f]/.test(path)) throw new Error("Invalid storage path");
  for (const seg of path.split("/")) if (!seg || seg === "." || seg === "..") throw new Error("Invalid storage path");
  return path;
}

function r2Map(env: Env): Record<string, { bucket: string; prefix: string }> {
  const priv = env.R2_PRIVATE_BUCKET || "wediza-private";
  const pub = env.R2_PUBLISHED_BUCKET || "wediza-published";
  return {
    "customer-private": { bucket: priv, prefix: "originals/" },
    deliverables: { bucket: priv, prefix: "deliverables/" },
    staging: { bucket: priv, prefix: "staging/" },
    "wedding-public": { bucket: pub, prefix: "published/" },
    state: { bucket: pub, prefix: "state/" },
  };
}

export function resolveTarget(bucket: string, path: string, env: Env = process.env): Target {
  if (!isR2(env)) return { Bucket: bucket, Key: path };
  const m = r2Map(env)[bucket];
  if (!m) throw new Error(`Bucket "${bucket}" is not available with STORAGE_LAYOUT=r2`);
  return { Bucket: m.bucket, Key: m.prefix + safeKey(path) };
}

/** Physical bucket and key prefix of a logical bucket (for listing); null when the bucket is not mapped. */
export function resolvePrefix(bucket: string, prefix: string, env: Env = process.env): Target | null {
  if (!isR2(env)) return { Bucket: bucket, Key: prefix };
  const m = r2Map(env)[bucket];
  return m ? { Bucket: m.bucket, Key: m.prefix + prefix } : null;
}

/** Inverse of resolveTarget for list results: the logical path of a physical key, or null if it is outside the bucket's prefix. */
export function logicalPath(bucket: string, key: string, env: Env = process.env): string | null {
  if (!isR2(env)) return key;
  const m = r2Map(env)[bucket];
  return m && key.startsWith(m.prefix) ? key.slice(m.prefix.length) : null;
}
