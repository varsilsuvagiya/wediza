import { NextResponse, type NextRequest } from "next/server";
import { log } from "@/lib/log";
import { z } from "zod";
import { sql, dbError } from "@/lib/db/sql";
import { removeObjects, signedUrl, uploadObject } from "@/lib/storage";
import { loadFormByToken } from "@/features/inquiries/public";
import { enabledFields } from "@/features/inquiries/form-schema";
import { detectImage, IMAGE_MAX_BYTES } from "@/lib/files";
import { normalizeImage } from "@/lib/images";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp } from "@/lib/request";


const BUCKET = "customer-private";

function fail(status: number, error: string) {
  if (status < 500) log.warn("upload.rejected", { meta: { status, reason: error } });
  return NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

/** Upload one image for a files field of an open inquiry form. */
export async function POST(request: NextRequest, ctx: RouteContext<"/api/f/[token]/upload">) {
  const { token } = await ctx.params;
  const ip = (await clientIp()) ?? "unknown";
  const limit = await rateLimit("form-upload", `${ip}:${token.slice(0, 12)}`, 40, "10 m");
  if (!limit.success) return fail(429, "rate_limited");

  // Reject oversized bodies before buffering them.
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > IMAGE_MAX_BYTES + 64 * 1024) return fail(413, "too_large");

  const form = await loadFormByToken(token);
  if (form.state !== "open") return fail(404, "invalid");

  let body: FormData;
  try {
    body = await request.formData();
  } catch {
    return fail(400, "bad_request");
  }
  const fieldKey = body.get("field");
  const file = body.get("file");
  if (typeof fieldKey !== "string" || !(file instanceof File)) return fail(400, "bad_request");

  const field = enabledFields(form.schema).find((f) => f.key === fieldKey && f.type === "files");
  if (!field) return fail(400, "bad_field");
  if (form.uploads.filter((u) => u.field_key === fieldKey).length >= (field.maxFiles ?? 10)) return fail(400, "too_many");
  if (file.size === 0 || file.size > IMAGE_MAX_BYTES) return fail(413, "too_large");

  const input = Buffer.from(await file.arrayBuffer());
  const kind = detectImage(input);
  if (!kind) return fail(415, "unsupported_type");
  if (kind === "image/heic") return fail(415, "heic");

  let image: Awaited<ReturnType<typeof normalizeImage>>;
  try {
    image = await normalizeImage(input);
  } catch {
    return fail(415, "unreadable");
  }

  // Unique random path, so no existing object is ever overwritten.
  const path = `forms/${form.id}/${crypto.randomUUID()}.jpg`;
  try {
    await uploadObject(BUCKET, path, image.data, { contentType: "image/jpeg" });
  } catch {
    return fail(500, "server"); // logged by uploadObject()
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

  log.info("upload.create", { entity: { type: "inquiry_forms", id: form.id }, meta: { uploadId: row.id, field: field.key, bytes: image.data.length } });
  const url = await signedUrl(BUCKET, path, 3600).catch(() => null);
  return NextResponse.json({ id: row.id, url }, { headers: { "Cache-Control": "no-store" } });
}

/** Remove one of this form's uploads. */
export async function DELETE(request: NextRequest, ctx: RouteContext<"/api/f/[token]/upload">) {
  const { token } = await ctx.params;
  const id = request.nextUrl.searchParams.get("id");
  if (!z.string().uuid().safeParse(id).success) return fail(400, "bad_request");

  const form = await loadFormByToken(token);
  if (form.state !== "open") return fail(404, "invalid");
  const upload = form.uploads.find((u) => u.id === id);
  if (!upload) return fail(404, "not_found");

  await removeObjects(BUCKET, [upload.path]).catch(() => {});
  await sql`delete from uploads where id = ${upload.id} and inquiry_form_id = ${form.id}`.catch((e) => log.error("db.upload_delete_failed", { entity: { type: "inquiry_forms", id: form.id }, error: e }));
  log.info("upload.delete", { entity: { type: "inquiry_forms", id: form.id }, meta: { uploadId: upload.id } });
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
