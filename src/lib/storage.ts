import "server-only";
import { DeleteObjectsCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

/**
 * File storage over the standard S3 API. Works with Supabase Storage (S3 connection),
 * Cloudflare R2, AWS S3, MinIO… Switching provider = changing env, not code.
 *   S3_ENDPOINT          e.g. https://<ref>.storage.supabase.co/storage/v1/s3
 *   S3_REGION            e.g. ap-south-1 (Supabase: your project region)
 *   S3_ACCESS_KEY_ID / S3_SECRET_ACCESS_KEY
 *   STORAGE_PUBLIC_URL   base URL for public buckets, joined as <base>/<bucket>/<path>
 *                        (Supabase: https://<ref>.supabase.co/storage/v1/object/public)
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

type Body = Buffer | Uint8Array | Blob | ArrayBuffer;

async function toBytes(body: Body): Promise<Uint8Array> {
  if (body instanceof Uint8Array) return body;
  if (body instanceof ArrayBuffer) return new Uint8Array(body);
  return new Uint8Array(await body.arrayBuffer());
}

/** Upload (overwrites an existing object). Throws on failure. */
export async function uploadObject(bucket: string, path: string, body: Body, opts: { contentType?: string; cacheControl?: string } = {}): Promise<void> {
  await s3().send(
    new PutObjectCommand({ Bucket: bucket, Key: path, Body: await toBytes(body), ContentType: opts.contentType, CacheControl: opts.cacheControl }),
  );
}

/** Download an object's bytes. Throws when it doesn't exist. */
export async function downloadObject(bucket: string, path: string): Promise<Buffer> {
  const res = await s3().send(new GetObjectCommand({ Bucket: bucket, Key: path }));
  if (!res.Body) throw new Error(`Empty object ${bucket}/${path}`);
  return Buffer.from(await res.Body.transformToByteArray());
}

/** Delete objects. Missing objects are ignored. */
export async function removeObjects(bucket: string, paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  await s3().send(new DeleteObjectsCommand({ Bucket: bucket, Delete: { Objects: paths.map((Key) => ({ Key })), Quiet: true } }));
}

/** Short-lived signed GET URL. `download` forces a file download with that name. Call only after authorising the viewer. */
export async function signedUrl(bucket: string, path: string, expiresIn = 600, opts: { download?: string } = {}): Promise<string> {
  return getSignedUrl(
    s3(),
    new GetObjectCommand({
      Bucket: bucket,
      Key: path,
      ResponseContentDisposition: opts.download ? `attachment; filename="${opts.download.replace(/["\\\r\n]/g, "")}"` : undefined,
    }),
    { expiresIn },
  );
}

/** Signed URLs for many objects, keyed by path. Failures are logged and skipped. */
export async function signedUrls(bucket: string, paths: string[], expiresIn = 600): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  await Promise.all(
    paths.map(async (p) => {
      try {
        out.set(p, await signedUrl(bucket, p, expiresIn));
      } catch (e) {
        console.error("[storage] sign failed:", p, e instanceof Error ? e.message : e);
      }
    }),
  );
  return out;
}

/** Permanent URL of an object in a public bucket (wedding-public). */
export function publicUrl(bucket: string, path: string): string {
  const base = process.env.STORAGE_PUBLIC_URL?.replace(/\/+$/, "");
  if (!base) throw new Error("STORAGE_PUBLIC_URL is not set");
  return `${base}/${bucket}/${path.split("/").map(encodeURIComponent).join("/")}`;
}
