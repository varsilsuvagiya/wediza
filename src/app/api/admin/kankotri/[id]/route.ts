import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { createServiceClient } from "@/lib/db/service";
import { audit } from "@/lib/audit";
import { renderPdf } from "@/lib/pdf";
import { optionsSchema, printToken } from "@/features/kankotri/data";

export const maxDuration = 60;

/** Generate a Kankotri PDF for a project and store it as a deliverable. */
export async function POST(request: NextRequest, ctx: RouteContext<"/api/admin/kankotri/[id]">) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (!process.env.TOKEN_SECRET) return NextResponse.json({ error: "TOKEN_SECRET not configured" }, { status: 500 });

  const body = await request.json().catch(() => ({}));
  const opts = optionsSchema.parse({ format: body.format, size: body.size, locale: body.locale });

  const { data: wedding } = await (await createClient()).from("weddings").select("id, code").eq("id", id).is("deleted_at", null).maybeSingle();
  if (!wedding) return NextResponse.json({ error: "not_found" }, { status: 404 });

  // The renderer loads the print page over HTTP from this same deployment.
  const origin = process.env.PDF_RENDER_ORIGIN || request.nextUrl.origin;
  const url = `${origin}/print/kankotri/${id}?${new URLSearchParams({ format: opts.format, size: opts.size, lang: opts.locale, t: printToken(id) })}`;

  let pdf: Buffer;
  let overflowingPages: number[] = [];
  try {
    ({ pdf, overflowingPages } = await renderPdf(url, ".k-inner"));
  } catch (e) {
    console.error("[kankotri] render failed:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "render_failed" }, { status: 500 });
  }

  const db = createServiceClient();
  const path = `kankotri/${id}/${wedding.code}-${opts.locale}-${opts.format}-${opts.size}-${Date.now()}.pdf`;
  const { error: upErr } = await db.storage.from("deliverables").upload(path, pdf, { contentType: "application/pdf" });
  if (upErr) return NextResponse.json({ error: "storage_failed" }, { status: 500 });

  const { data: upload } = await db
    .from("uploads")
    .insert({ wedding_id: id, kind: "deliverable", bucket: "deliverables", path, mime: "application/pdf", bytes: pdf.length })
    .select("id")
    .single();
  await db.from("deliverables").insert({ wedding_id: id, kind: "pdf", status: "ready", upload_id: upload?.id ?? null, meta: { ...opts, bytes: pdf.length, overflowingPages } });

  await audit({ actorId: admin.userId, actorType: "admin", action: "kankotri.generate", entity: "weddings", entityId: id, diff: opts });
  const { data: signed } = await db.storage.from("deliverables").createSignedUrl(path, 600, { download: `${wedding.code}-kankotri-${opts.locale}.pdf` });
  return NextResponse.json({ ok: true, url: signed?.signedUrl ?? null, bytes: pdf.length, overflowingPages });
}
