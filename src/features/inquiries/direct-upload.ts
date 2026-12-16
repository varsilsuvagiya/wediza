import "server-only";
import { log } from "@/lib/log";
import { sql } from "@/lib/db/sql";
import { detectImage } from "@/lib/files";
import { normalizeImage } from "@/lib/images";
import { downloadObject, downloadRange, headObject, presignPut, removeObjects, signedUrl, uploadObject } from "@/lib/storage";
import { isR2 } from "@/lib/storage-layout";
import { sign, verify } from "@/lib/tokens";
import { enabledFields } from "./form-schema";
import type { LoadedForm } from "./public";

/**
 * Direct browser-to-R2 upload of a customer's photo (R2 layout only; the legacy server upload stays for the Supabase layout).
 *   init      the server checks the form, field, count, type and size, and hands out (1) a 5-minute presigned PUT for staging/<id>
 *             bound to that key, type and length, and (2) a signed claim describing exactly this one upload.
 *   (browser) PUTs the file straight to the store, bypassing Vercel's 4.5 MB request limit.
 *   complete  the server reads the object back, checks its size, sniffs the REAL file type from its bytes, re-encodes it (EXIF and
 *             GPS dropped, as before), writes the private original, records it, and deletes the staging object.
 * No database row exists until the bytes have been verified, so an abandoned upload leaves only a staging object, which a lifecycle
 * rule and the daily job remove. A presigned link cannot vouch for what was uploaded; only `complete` can.
 */
export const DIRECT_MAX_BYTES = 20 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const CLAIM_SECONDS = 900;
const BUCKET = "customer-private";

type Open = Extract<LoadedForm, { state: "open" }>;
type Claim = { f: string; i: string; k: string; n: number; t: string };
export type DirectError = { ok: false; status: number; error: string };
export type DirectInit = { ok: true; id: string; url: string; headers: Record<string, string>; claim: string } | DirectError;
export type DirectDone = { ok: true; id: string; url: string | null } | DirectError;

const fail = (status: number, error: string): DirectError => ({ ok: false, status, error });
const secret = () => process.env.TOKEN_SECRET;

export function directUploadAvailable(): boolean {
  return isR2() && !!secret();
}

function fieldOf(form: Open, key: unknown) {
  return typeof key === "string" ? enabledFields(form.schema).find((f) => f.key === key && f.type === "files") : undefined;
}

export async function initDirectUpload(form: Open, input: unknown): Promise<DirectInit> {
  if (!directUploadAvailable()) return fail(404, "direct_upload_unavailable");
  const b = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const field = fieldOf(form, b.field);
  if (!field) return fail(400, "bad_field");
  if (form.uploads.filter((u) => u.field_key === field.key).length >= (field.maxFiles ?? 10)) return fail(400, "too_many");
  const size = b.size;
  if (typeof size !== "number" || !Number.isInteger(size) || size < 1 || size > DIRECT_MAX_BYTES) return fail(413, "too_large");
  const type = b.type;
  if (typeof type !== "string" || !(ALLOWED_TYPES as readonly string[]).includes(type)) return fail(415, "unsupported_type");

  const id = crypto.randomUUID();
  const url = await presignPut("staging", id, { contentType: type, contentLength: size, expiresIn: 300 });
  const claim = sign(JSON.stringify({ f: form.id, i: id, k: field.key, n: size, t: type } satisfies Claim), secret()!, CLAIM_SECONDS);
  return { ok: true, id, url, headers: { "Content-Type": type }, claim };
}

function readClaim(raw: unknown): Claim | null {
  if (typeof raw !== "string" || !secret()) return null;
  const payload = verify(raw, secret()!);
  if (!payload) return null;
  try {
    const c = JSON.parse(payload) as Claim;
    return typeof c.f === "string" && typeof c.i === "string" && /^[0-9a-f-]{36}$/.test(c.i) && typeof c.k === "string" && Number.isInteger(c.n) && typeof c.t === "string" ? c : null;
  } catch {
    return null;
  }
}

export async function completeDirectUpload(form: Open, input: unknown): Promise<DirectDone> {
  if (!directUploadAvailable()) return fail(404, "direct_upload_unavailable");
  const claim = readClaim((input as { claim?: unknown } | null)?.claim);
  if (!claim || claim.f !== form.id) return fail(400, "bad_claim"); // another form's claim, tampered, or expired
  const field = fieldOf(form, claim.k);
  if (!field) return fail(400, "bad_field");
  if (form.uploads.filter((u) => u.field_key === field.key).length >= (field.maxFiles ?? 10)) {
    await removeObjects("staging", [claim.i]).catch(() => {});
    return fail(400, "too_many");
  }

  const reject = async (status: number, error: string) => {
    await removeObjects("staging", [claim.i]).catch(() => {});
    log.warn("upload.rejected", { entity: { type: "inquiry_forms", id: form.id }, meta: { status, reason: error, direct: true } });
    return fail(status, error);
  };

  const head = await headObject("staging", claim.i);
  if (!head) return fail(400, "not_uploaded"); // nothing there (never uploaded, already completed, or expired)
  if (head.size !== claim.n) return reject(413, "too_large"); // not what was declared

  // What the file REALLY is, from its first bytes: never the browser's word or the file name.
  const kind = detectImage(await downloadRange("staging", claim.i, 0, 15));
  if (!kind) return reject(415, "unsupported_type");
  if (kind === "image/heic") return reject(415, "heic");

  let image: Awaited<ReturnType<typeof normalizeImage>>;
  try {
    image = await normalizeImage(await downloadObject("staging", claim.i));
  } catch {
    return reject(415, "unreadable");
  }

  const path = `forms/${form.id}/${crypto.randomUUID()}.jpg`; // a fresh random name: no existing object is ever overwritten
  try {
    await uploadObject(BUCKET, path, image.data, { contentType: "image/jpeg" });
  } catch {
    return fail(500, "server"); // logged by uploadObject(); the staging object stays so the browser can retry
  }
  let row: { id: string };
  try {
    [row] = await sql<{ id: string }[]>`
      insert into uploads (inquiry_form_id, kind, field_key, bucket, path, mime, bytes, width, height)
      values (${form.id}, ${field.uploadKind ?? "custom"}, ${field.key}, ${BUCKET}, ${path}, 'image/jpeg', ${image.data.length}, ${image.width}, ${image.height})
      returning id`;
  } catch (e) {
    await removeObjects(BUCKET, [path]).catch(() => {});
    log.error("db.upload_insert_failed", { entity: { type: "inquiry_forms", id: form.id }, error: e });
    return fail(500, "server");
  }
  await removeObjects("staging", [claim.i]).catch(() => {});
  log.info("upload.create", { entity: { type: "inquiry_forms", id: form.id }, meta: { uploadId: row.id, field: field.key, bytes: image.data.length, direct: true } });
  return { ok: true, id: row.id, url: await signedUrl(BUCKET, path, 300).catch(() => null) };
}
