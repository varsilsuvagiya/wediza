import "server-only";
import { log } from "@/lib/log";
import { markLogged } from "@/lib/log/core";
import { DeleteObjectsCommand, GetObjectCommand, HeadObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * File storage over the standard S3 API. Works with Supabase Storage (S3 connection),
 * Cloudflare R2, AWS S3, MinIO… Switching provider = changing env, not code.
 *   S3_ENDPOINT          e.g. https://<ref>.storage.supabase.co/storage/v1/s3
 *   S3_REGION            e.g. ap-south-1 (Supabase: your project region)
 *   S3_ACCESS_KEY_ID / S3_SECRET_ACCESS_KEY
 *   STORAGE_PUBLIC_URL   base URL for public buckets, joined as <base>/<bucket>/<path>
 *                        (Supabase: https://<ref>.supabase.co/storage/v1/object/public)
 *   STORAGE_PUBLIC_URL_<BUCKET>  address of one public bucket (Cloudflare R2), e.g. STORAGE_PUBLIC_URL_WEDDING_PUBLIC
 * Cloudflare R2: S3_ENDPOINT=https://<account id>.r2.cloudflarestorage.com, S3_REGION=auto.
 * Bucket names are the same as before: customer-private, wedding-public, deliverables, studio-assets.
 */

const g = globalThis as unknown as { __wzS3?: S3Client };

function s3(): S3Client {
  if (g.__wzS3) return g.__wzS3;
  const { S3_ENDPOINT, S3_REGION, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;
  if (!S3_ENDPOINT || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) throw new Error("S3 storage is not configured (S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY)");
  g.__wzS3 = new S3Client({
    endpoint: S3_ENDPOINT,
    region: S3_REGION || "auto",
    forcePathStyle: true,
    credentials: { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY },
    // Non-AWS S3 servers reject the SDK's default flexible-checksum headers.
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  return g.__wzS3;
}

/** Log a failed storage call (bucket, op, duration; never the signed URL) and rethrow it unchanged. */
async function tracked<T>(op: string, bucket: string, fn: () => Promise<T>): Promise<T> {
  const t0 = performance.now();
  try {
    return await fn();
  } catch (e) {
    log.error(`storage.${op}_failed`, { error: e, durationMs: performance.now() - t0, meta: { bucket } });
    markLogged(e);
    throw e;
  }
}

type Body = Buffer | Uint8Array | Blob | ArrayBuffer;

async function toBytes(body: Body): Promise<Uint8Array> {
  if (body instanceof Uint8Array) return body;
  if (body instanceof ArrayBuffer) return new Uint8Array(body);
  return new Uint8Array(await body.arrayBuffer());
}

/** Upload (overwrites an existing object). Throws on failure. */
export async function uploadObject(bucket: string, path: string, body: Body, opts: { contentType?: string; cacheControl?: string } = {}): Promise<void> {
  const bytes = await toBytes(body);
  await tracked("upload", bucket, () =>
    s3().send(new PutObjectCommand({ Bucket: bucket, Key: path, Body: bytes, ContentType: opts.contentType, CacheControl: opts.cacheControl })),
  );
}

/** Download an object's bytes. Throws when it doesn't exist. */
export async function downloadObject(bucket: string, path: string): Promise<Buffer> {
  return tracked("download", bucket, async () => {
    const res = await s3().send(new GetObjectCommand({ Bucket: bucket, Key: path }));
    if (!res.Body) throw new Error(`Empty object ${bucket}/${path}`);
    return Buffer.from(await res.Body.transformToByteArray());
  });
}

/** True when the object exists. Errors other than "not found" are thrown. */
export async function objectExists(bucket: string, path: string): Promise<boolean> {
  try {
    await s3().send(new HeadObjectCommand({ Bucket: bucket, Key: path }));
    return true;
  } catch (e) {
    if ((e as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode === 404) return false;
    throw e;
  }
}

/** Object keys under a prefix (server-side only; buckets are not listable by the public). */
export async function listObjects(bucket: string, prefix: string): Promise<string[]> {
  const keys: string[] = [];
  let token: string | undefined;
  do {
    const res = await s3().send(new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken: token }));
    keys.push(...(res.Contents ?? []).flatMap((o) => (o.Key ? [o.Key] : [])));
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token);
  return keys;
}

/** Delete objects. Missing objects are ignored. */
export async function removeObjects(bucket: string, paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  await tracked("remove", bucket, () => s3().send(new DeleteObjectsCommand({ Bucket: bucket, Delete: { Objects: paths.map((Key) => ({ Key })), Quiet: true } })));
}

/** Short-lived signed GET URL. `download` forces a file download with that name. Call only after authorising the viewer. */
export async function signedUrl(bucket: string, path: string, expiresIn = 600, opts: { download?: string } = {}): Promise<string> {
  return tracked("sign", bucket, () => getSignedUrl(
    s3(),
    new GetObjectCommand({
      Bucket: bucket,
      Key: path,
      ResponseContentDisposition: opts.download ? `attachment; filename="${opts.download.replace(/["\\\r\n]/g, "")}"` : undefined,
    }),
    { expiresIn },
  ));
}

/** Signed URLs for many objects, keyed by path. Failures are logged and skipped. */
export async function signedUrls(bucket: string, paths: string[], expiresIn = 600): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  await Promise.all(
    paths.map(async (p) => {
      try {
        out.set(p, await signedUrl(bucket, p, expiresIn));
      } catch (e) {
        void e; // already logged by signedUrl()
      }
    }),
  );
  return out;
}

/**
 * Permanent URL of an object in a public bucket (wedding-public).
 * A bucket with its own address (Cloudflare R2: one domain per public bucket) uses STORAGE_PUBLIC_URL_<BUCKET>,
 * e.g. STORAGE_PUBLIC_URL_WEDDING_PUBLIC=https://media.example.com ; otherwise <STORAGE_PUBLIC_URL>/<bucket>/<path>.
 */
export function publicUrl(bucket: string, path: string): string {
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  const own = process.env[`STORAGE_PUBLIC_URL_${bucket.toUpperCase().replace(/-/g, "_")}`]?.replace(/\/+$/, "");
  if (own) return `${own}/${encoded}`;
  const base = process.env.STORAGE_PUBLIC_URL?.replace(/\/+$/, "");
  if (!base) throw new Error(`No public URL configured for bucket ${bucket} (STORAGE_PUBLIC_URL or STORAGE_PUBLIC_URL_${bucket.toUpperCase().replace(/-/g, "_")})`);
  return `${base}/${bucket}/${encoded}`;
}
