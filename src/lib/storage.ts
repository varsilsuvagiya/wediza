import "server-only";
import { log } from "@/lib/log";
import { markLogged } from "@/lib/log/core";
import {
  AbortMultipartUploadCommand, CompleteMultipartUploadCommand, CopyObjectCommand, CreateMultipartUploadCommand, DeleteObjectsCommand, GetObjectCommand,
  HeadObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client, UploadPartCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { isR2, logicalPath, maxSignedSeconds, resolvePrefix, resolveTarget } from "@/lib/storage-layout";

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
 * Bucket names are logical (customer-private, deliverables, wedding-public, staging, state); src/lib/storage-layout.ts maps them to
 * physical buckets. With STORAGE_LAYOUT=r2 everything is private and publicUrl() is disabled: browsers only ever get short signed links
 * (5 minutes), or published media through the Cloudflare Worker / the /media gateway.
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
    // A stalled connection must fail fast (and be retried) instead of hanging a whole server action until the platform kills it.
    requestHandler: { connectionTimeout: 5000, requestTimeout: 20000 },
    maxAttempts: 3,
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
  const t = resolveTarget(bucket, path);
  await tracked("upload", bucket, () =>
    s3().send(new PutObjectCommand({ Bucket: t.Bucket, Key: t.Key, Body: bytes, ContentType: opts.contentType, CacheControl: opts.cacheControl })),
  );
}

/** Download an object's bytes. Throws when it doesn't exist. */
export async function downloadObject(bucket: string, path: string): Promise<Buffer> {
  const t = resolveTarget(bucket, path);
  return tracked("download", bucket, async () => {
    const res = await s3().send(new GetObjectCommand({ Bucket: t.Bucket, Key: t.Key }));
    if (!res.Body) throw new Error(`Empty object ${bucket}/${path}`);
    return Buffer.from(await res.Body.transformToByteArray());
  });
}

/** An object as a stream, optionally one byte range. null when it does not exist. Used by the /media gateway so large files are never held in memory. */
export async function getObjectStream(bucket: string, path: string, range?: { offset: number; length: number }): Promise<{ body: ReadableStream<Uint8Array> } | null> {
  const t = resolveTarget(bucket, path);
  try {
    const res = await s3().send(new GetObjectCommand({ Bucket: t.Bucket, Key: t.Key, ...(range ? { Range: `bytes=${range.offset}-${range.offset + range.length - 1}` } : {}) }));
    return res.Body ? { body: res.Body.transformToWebStream() as ReadableStream<Uint8Array> } : null;
  } catch (e) {
    const code = (e as { $metadata?: { httpStatusCode?: number }; name?: string });
    if (code.$metadata?.httpStatusCode === 404 || code.name === "NoSuchKey") return null;
    throw e;
  }
}

/** The first bytes of an object (to check what a file really is without downloading it). */
export async function downloadRange(bucket: string, path: string, start: number, end: number): Promise<Buffer> {
  const t = resolveTarget(bucket, path);
  return tracked("range", bucket, async () => {
    const res = await s3().send(new GetObjectCommand({ Bucket: t.Bucket, Key: t.Key, Range: `bytes=${start}-${end}` }));
    return Buffer.from(await res.Body!.transformToByteArray());
  });
}

export type ObjectHead = { size: number; contentType: string | undefined; etag: string | undefined };

/** Size, type and ETag of an object, or null when it does not exist. */
export async function headObject(bucket: string, path: string): Promise<ObjectHead | null> {
  const t = resolveTarget(bucket, path);
  try {
    const r = await s3().send(new HeadObjectCommand({ Bucket: t.Bucket, Key: t.Key }));
    return { size: Number(r.ContentLength ?? 0), contentType: r.ContentType, etag: r.ETag?.replace(/"/g, "") };
  } catch (e) {
    if ((e as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode === 404) return null;
    throw e;
  }
}

/** True when the object exists. Errors other than "not found" are thrown. */
export async function objectExists(bucket: string, path: string): Promise<boolean> {
  return (await headObject(bucket, path)) !== null;
}

/** Object paths (logical, without the physical prefix) under a prefix. Server-side only; buckets are never publicly listable. */
export async function listObjects(bucket: string, prefix: string): Promise<string[]> {
  const t = resolvePrefix(bucket, prefix);
  if (!t) return [];
  const keys: string[] = [];
  let token: string | undefined;
  do {
    const res = await s3().send(new ListObjectsV2Command({ Bucket: t.Bucket, Prefix: t.Key, ContinuationToken: token }));
    for (const o of res.Contents ?? []) {
      const p = o.Key ? logicalPath(bucket, o.Key) : null;
      if (p) keys.push(p);
    }
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token);
  return keys;
}

/** Like listObjects, with each object's age and size (for cleanup jobs). */
export async function listObjectsDetailed(bucket: string, prefix: string): Promise<{ path: string; lastModified: Date; size: number }[]> {
  const t = resolvePrefix(bucket, prefix);
  if (!t) return [];
  const out: { path: string; lastModified: Date; size: number }[] = [];
  let token: string | undefined;
  do {
    const res = await s3().send(new ListObjectsV2Command({ Bucket: t.Bucket, Prefix: t.Key, ContinuationToken: token }));
    for (const o of res.Contents ?? []) {
      const p = o.Key ? logicalPath(bucket, o.Key) : null;
      if (p && o.LastModified) out.push({ path: p, lastModified: o.LastModified, size: Number(o.Size ?? 0) });
    }
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token);
  return out;
}

/** Delete objects. Missing objects are ignored. */
export async function removeObjects(bucket: string, paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  const targets = paths.map((p) => resolveTarget(bucket, p));
  // One request deletes up to 1000 keys; all targets of one logical bucket share a physical bucket.
  for (let i = 0; i < targets.length; i += 1000) {
    const chunk = targets.slice(i, i + 1000);
    await tracked("remove", bucket, () => s3().send(new DeleteObjectsCommand({ Bucket: chunk[0].Bucket, Delete: { Objects: chunk.map(({ Key }) => ({ Key })), Quiet: true } })));
  }
}

/** Copy one object to another place (inside the same store: no download). Throws when the source is missing. */
export async function copyObject(from: { bucket: string; path: string }, to: { bucket: string; path: string }, opts: { contentType?: string; cacheControl?: string } = {}): Promise<void> {
  const a = resolveTarget(from.bucket, from.path);
  const b = resolveTarget(to.bucket, to.path);
  await tracked("copy", to.bucket, () =>
    s3().send(new CopyObjectCommand({
      Bucket: b.Bucket, Key: b.Key, CopySource: `${a.Bucket}/${a.Key.split("/").map(encodeURIComponent).join("/")}`,
      ...(opts.contentType ? { ContentType: opts.contentType, MetadataDirective: "REPLACE" as const } : {}), CacheControl: opts.cacheControl,
    })),
  );
}

/** Short-lived signed GET URL. `download` forces a file download with that name. Call only after authorising the viewer. */
export async function signedUrl(bucket: string, path: string, expiresIn = 300, opts: { download?: string } = {}): Promise<string> {
  const t = resolveTarget(bucket, path);
  return tracked("sign", bucket, () => getSignedUrl(
    s3(),
    new GetObjectCommand({
      Bucket: t.Bucket,
      Key: t.Key,
      ResponseContentDisposition: opts.download ? `attachment; filename="${opts.download.replace(/["\\\r\n]/g, "")}"` : undefined,
    }),
    { expiresIn: Math.min(Math.max(1, expiresIn), maxSignedSeconds()) },
  ));
}

/** Signed URLs for many objects, keyed by path. Failures are logged and skipped. */
export async function signedUrls(bucket: string, paths: string[], expiresIn = 300): Promise<Map<string, string>> {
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

// ───────────── direct browser uploads (presigned PUT, multipart) ─────────────

/**
 * Permission for the browser to PUT one object straight to the store. The link is bound to this key, this content type
 * and (when given) this exact length, and expires in `expiresIn` seconds (at most 15 minutes). The server must still check
 * what arrived: a presigned link cannot vouch for the bytes.
 */
export async function presignPut(bucket: string, path: string, opts: { contentType: string; contentLength?: number; expiresIn?: number }): Promise<string> {
  const t = resolveTarget(bucket, path);
  const signable = new Set(["content-type", ...(opts.contentLength ? ["content-length"] : [])]);
  return tracked("presign_put", bucket, () => getSignedUrl(
    s3(),
    new PutObjectCommand({ Bucket: t.Bucket, Key: t.Key, ContentType: opts.contentType, ...(opts.contentLength ? { ContentLength: opts.contentLength } : {}) }),
    { expiresIn: Math.min(Math.max(1, opts.expiresIn ?? 300), 900), signableHeaders: signable },
  ));
}

/** Start a multipart upload (large files). Returns the upload id; parts are uploaded with presignPart(). */
export async function createMultipart(bucket: string, path: string, contentType: string): Promise<string> {
  const t = resolveTarget(bucket, path);
  const r = await tracked("multipart_create", bucket, () => s3().send(new CreateMultipartUploadCommand({ Bucket: t.Bucket, Key: t.Key, ContentType: contentType })));
  if (!r.UploadId) throw new Error("Storage did not return an upload id");
  return r.UploadId;
}

export async function presignPart(bucket: string, path: string, uploadId: string, partNumber: number, expiresIn = 900): Promise<string> {
  if (!Number.isInteger(partNumber) || partNumber < 1 || partNumber > 10_000) throw new Error("Invalid part number");
  const t = resolveTarget(bucket, path);
  return tracked("presign_part", bucket, () => getSignedUrl(
    s3(),
    new UploadPartCommand({ Bucket: t.Bucket, Key: t.Key, UploadId: uploadId, PartNumber: partNumber }),
    { expiresIn: Math.min(Math.max(1, expiresIn), 3600) },
  ));
}

export async function completeMultipart(bucket: string, path: string, uploadId: string, parts: { partNumber: number; etag: string }[]): Promise<void> {
  const t = resolveTarget(bucket, path);
  const sorted = [...parts].sort((a, b) => a.partNumber - b.partNumber).map((p) => ({ PartNumber: p.partNumber, ETag: p.etag }));
  await tracked("multipart_complete", bucket, () => s3().send(new CompleteMultipartUploadCommand({ Bucket: t.Bucket, Key: t.Key, UploadId: uploadId, MultipartUpload: { Parts: sorted } })));
}

export async function abortMultipart(bucket: string, path: string, uploadId: string): Promise<void> {
  const t = resolveTarget(bucket, path);
  await tracked("multipart_abort", bucket, () => s3().send(new AbortMultipartUploadCommand({ Bucket: t.Bucket, Key: t.Key, UploadId: uploadId }))).catch(() => {});
}

/**
 * Permanent URL of an object in a public bucket (legacy Supabase layout only).
 * With STORAGE_LAYOUT=r2 there are no public URLs: published media is served by the media Worker or the /media gateway.
 */
export function publicUrl(bucket: string, path: string): string {
  if (isR2()) throw new Error("Public URLs are disabled with STORAGE_LAYOUT=r2 (private buckets only)");
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  const own = process.env[`STORAGE_PUBLIC_URL_${bucket.toUpperCase().replace(/-/g, "_")}`]?.replace(/\/+$/, "");
  if (own) return `${own}/${encoded}`;
  const base = process.env.STORAGE_PUBLIC_URL?.replace(/\/+$/, "");
  if (!base) throw new Error(`No public URL configured for bucket ${bucket} (STORAGE_PUBLIC_URL or STORAGE_PUBLIC_URL_${bucket.toUpperCase().replace(/-/g, "_")})`);
  return `${base}/${bucket}/${encoded}`;
}
