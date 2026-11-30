import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/db/service";
import { loadFormByToken } from "@/features/inquiries/public";
import { enabledFields } from "@/features/inquiries/form-schema";
import { detectImage, IMAGE_MAX_BYTES } from "@/lib/files";
import { normalizeImage } from "@/lib/images";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp } from "@/lib/request";


const BUCKET = "customer-private";

function fail(status: number, error: string) {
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

  const db = createServiceClient();
  const path = `forms/${form.id}/${crypto.randomUUID()}.jpg`;
  const { error: upErr } = await db.storage.from(BUCKET).upload(path, image.data, { contentType: "image/jpeg", upsert: false });
  if (upErr) {
    console.error("[upload] storage failed:", upErr.message);
    return fail(500, "server");
  }

  const { data: row, error: rowErr } = await db
    .from("uploads")
    .insert({
      inquiry_form_id: form.id,
      kind: field.uploadKind ?? "custom",
      field_key: field.key,
      bucket: BUCKET,
      path,
      mime: "image/jpeg",
      bytes: image.data.length,
      width: image.width,
      height: image.height,
    })
    .select("id")
    .single();
  if (rowErr) {
    await db.storage.from(BUCKET).remove([path]);
    console.error("[upload] row failed:", rowErr.message);
    return fail(500, "server");
  }

  const { data: signed } = await db.storage.from(BUCKET).createSignedUrl(path, 3600);
  return NextResponse.json({ id: row.id, url: signed?.signedUrl ?? null }, { headers: { "Cache-Control": "no-store" } });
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

  const db = createServiceClient();
  await db.storage.from(BUCKET).remove([upload.path]);
  await db.from("uploads").delete().eq("id", upload.id).eq("inquiry_form_id", form.id);
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
