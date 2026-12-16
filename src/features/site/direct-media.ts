import "server-only";
import { log } from "@/lib/log";
import { isMp3, isMp4 } from "@/lib/files";
import { abortMultipart, completeMultipart, copyObject, createMultipart, downloadRange, headObject, presignPart, presignPut, removeObjects, signedUrl } from "@/lib/storage";
import { isR2 } from "@/lib/storage-layout";
import { sign, verify } from "@/lib/tokens";

/**
 * Admin uploads of music and video, direct to R2 (the Vercel request limit is 4.5 MB; a song is bigger). Same shape as the
 * customer photo flow: init hands out presigned links and a signed claim, the browser uploads, complete verifies the real
 * bytes (size, then file type from the first bytes) before the file is kept. Files up to 16 MB go in one PUT; larger ones
 * (video up to 100 MB) use multipart with 10 MB parts, each part presigned.
 */
export const MEDIA_RULES = {
  music: { type: "audio/mpeg", max: 20 * 1024 * 1024 },
  video: { type: "video/mp4", max: 100 * 1024 * 1024 },
} as const;
export type MediaKind = keyof typeof MEDIA_RULES;
export const SINGLE_MAX = 16 * 1024 * 1024;
export const PART_BYTES = 10 * 1024 * 1024; // R2 needs every part but the last to be the same size, and at least 5 MiB
const CLAIM_SECONDS = 3600;
const PRIVATE = "customer-private";

type Claim = { w: string; i: string; k: MediaKind; n: number; u?: string };
export type MediaError = { ok: false; status: number; error: string };
export type MediaInit =
  | { ok: true; id: string; kind: MediaKind; claim: string; single: { url: string; headers: Record<string, string> } | null; multipart: { partBytes: number; urls: string[] } | null }
  | MediaError;
export type MediaDone = { ok: true; path: string; url: string | null; size: number } | MediaError;

const fail = (status: number, error: string): MediaError => ({ ok: false, status, error });
const secret = () => process.env.TOKEN_SECRET;

/** Where a kept file lives. Music keeps the path shape the site editor already validates. */
export const finalPath = (weddingId: string, kind: MediaKind, id: string) => (kind === "music" ? `w/${weddingId}/music-${id}.mp3` : `media/${weddingId}/${id}.mp4`);

export async function initAdminMedia(weddingId: string, input: unknown): Promise<MediaInit> {
  if (!isR2() || !secret()) return fail(404, "direct_upload_unavailable");
  const b = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const kind = b.kind === "music" || b.kind === "video" ? b.kind : null;
  if (!kind) return fail(400, "bad_kind");
  const rule = MEDIA_RULES[kind];
  const size = b.size;
  if (typeof size !== "number" || !Number.isInteger(size) || size < 1 || size > rule.max) return fail(413, "too_large");
  if (b.type !== rule.type) return fail(415, "unsupported_type");

  const id = crypto.randomUUID();
  if (size <= SINGLE_MAX) {
    const url = await presignPut("staging", id, { contentType: rule.type, contentLength: size, expiresIn: 900 });
    const claim = sign(JSON.stringify({ w: weddingId, i: id, k: kind, n: size } satisfies Claim), secret()!, CLAIM_SECONDS);
    return { ok: true, id, kind, claim, single: { url, headers: { "Content-Type": rule.type } }, multipart: null };
  }
  const uploadId = await createMultipart("staging", id, rule.type);
  try {
    const count = Math.ceil(size / PART_BYTES);
    const urls = await Promise.all(Array.from({ length: count }, (_, i) => presignPart("staging", id, uploadId, i + 1, 3600)));
    const claim = sign(JSON.stringify({ w: weddingId, i: id, k: kind, n: size, u: uploadId } satisfies Claim), secret()!, CLAIM_SECONDS);
    return { ok: true, id, kind, claim, single: null, multipart: { partBytes: PART_BYTES, urls } };
  } catch (e) {
    await abortMultipart("staging", id, uploadId);
    throw e;
  }
}

function readClaim(raw: unknown): Claim | null {
  if (typeof raw !== "string" || !secret()) return null;
  const payload = verify(raw, secret()!);
  if (!payload) return null;
  try {
    const c = JSON.parse(payload) as Claim;
    const ok = typeof c.w === "string" && typeof c.i === "string" && /^[0-9a-f-]{36}$/.test(c.i) && (c.k === "music" || c.k === "video") && Number.isInteger(c.n) && (c.u === undefined || typeof c.u === "string");
    return ok ? c : null;
  } catch {
    return null;
  }
}

export async function completeAdminMedia(weddingId: string, input: unknown): Promise<MediaDone> {
  if (!isR2() || !secret()) return fail(404, "direct_upload_unavailable");
  const b = (input && typeof input === "object" ? input : {}) as { claim?: unknown; parts?: unknown };
  const claim = readClaim(b.claim);
  if (!claim || claim.w !== weddingId) return fail(400, "bad_claim");

  const reject = async (status: number, error: string) => {
    await removeObjects("staging", [claim.i]).catch(() => {});
    log.warn("upload.rejected", { entity: { type: "weddings", id: weddingId }, meta: { status, reason: error, kind: claim.k, direct: true } });
    return fail(status, error);
  };

  if (claim.u) {
    const parts = Array.isArray(b.parts) ? b.parts : [];
    const expected = Math.ceil(claim.n / PART_BYTES);
    const clean = parts.flatMap((p) => (p && typeof p === "object" && Number.isInteger((p as { partNumber: unknown }).partNumber) && typeof (p as { etag: unknown }).etag === "string" ? [{ partNumber: (p as { partNumber: number }).partNumber, etag: (p as { etag: string }).etag }] : []));
    const numbers = new Set(clean.map((p) => p.partNumber));
    if (clean.length !== expected || numbers.size !== expected || ![...numbers].every((n) => n >= 1 && n <= expected)) {
      await abortMultipart("staging", claim.i, claim.u);
      return fail(400, "bad_parts");
    }
    try {
      await completeMultipart("staging", claim.i, claim.u, clean);
    } catch {
      await abortMultipart("staging", claim.i, claim.u);
      return fail(400, "not_uploaded");
    }
  }

  const head = await headObject("staging", claim.i);
  if (!head) return fail(400, "not_uploaded");
  if (head.size !== claim.n) return reject(413, "too_large");
  const first = await downloadRange("staging", claim.i, 0, 15);
  if (!(claim.k === "music" ? isMp3(first) : isMp4(first))) return reject(415, "unsupported_type");

  const path = finalPath(weddingId, claim.k, claim.i);
  await copyObject({ bucket: "staging", path: claim.i }, { bucket: PRIVATE, path }, { contentType: MEDIA_RULES[claim.k].type });
  await removeObjects("staging", [claim.i]).catch(() => {});
  return { ok: true, path, url: await signedUrl(PRIVATE, path, 300).catch(() => null), size: head.size };
}
