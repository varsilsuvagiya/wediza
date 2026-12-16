import { NextResponse, type NextRequest } from "next/server";
import { log } from "@/lib/log";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { signedUrl, uploadObject } from "@/lib/storage";
import { audit } from "@/lib/audit";
import { renderPdf } from "@/lib/pdf";
import { artToken } from "@/lib/print-art";
import { optionsSchema, printToken } from "@/features/kankotri/data";

export const maxDuration = 60;

/** Generate a Kankotri PDF for a project and store it as a deliverable. */
export async function POST(request: NextRequest, ctx: RouteContext<"/api/admin/kankotri/[id]">) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (!process.env.TOKEN_SECRET) return NextResponse.json({ error: "TOKEN_SECRET not configured" }, { status: 500 });

  const raw: unknown = await request.json().catch(() => ({}));
  const body = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const opts = optionsSchema.parse({ format: body.format, size: body.size, locale: body.locale });

  const [wedding] = await sql<{ id: string; code: string }[]>`select id, code from weddings where id = ${id} and deleted_at is null`;
  if (!wedding) return NextResponse.json({ error: "not_found" }, { status: 404 });

  // The renderer loads the print page over HTTP from this same deployment.
  const origin = process.env.PDF_RENDER_ORIGIN || request.nextUrl.origin;
  const url = `${origin}/print/kankotri/${id}?${new URLSearchParams({ format: opts.format, size: opts.size, lang: opts.locale, t: printToken(id) })}`;

  let pdf: Buffer;
  let overflowingPages: number[] = [];
  let renderMs = 0;
  try {
    const t0 = performance.now();
    ({ pdf, overflowingPages } = await renderPdf(url, ".k-inner", { artToken: artToken() }));
    renderMs = performance.now() - t0;
  } catch (e) {
    log.error("pdf.render_failed", { entity: { type: "weddings", id }, error: e, meta: { kind: "kankotri", ...opts } });
    return NextResponse.json({ error: "render_failed" }, { status: 500 });
  }

  const path = `kankotri/${id}/${wedding.code}-${opts.locale}-${opts.format}-${opts.size}-${Date.now()}.pdf`;
  try {
    await uploadObject("deliverables", path, pdf, { contentType: "application/pdf" });
  } catch {
    // logged by uploadObject()
    return NextResponse.json({ error: "storage_failed" }, { status: 500 });
  }

  // Best effort, as before: the PDF is already stored.
  try {
    const [upload] = await sql<{ id: string }[]>`
      insert into uploads (wedding_id, kind, bucket, path, mime, bytes)
      values (${id}, 'deliverable', 'deliverables', ${path}, 'application/pdf', ${pdf.length}) returning id`;
    await sql`
      insert into deliverables (wedding_id, kind, status, upload_id, meta)
      values (${id}, 'pdf', 'ready', ${upload?.id ?? null}, ${sql.json({ ...opts, bytes: pdf.length, overflowingPages } as never)})`;
  } catch (e) {
    log.error("db.deliverable_insert_failed", { entity: { type: "weddings", id }, error: e });
  }

  await audit({ actorId: admin.userId, actorType: "admin", action: "kankotri.generate", entity: "weddings", entityId: id, diff: { ...opts, bytes: pdf.length, overflowingPages, renderMs: Math.round(renderMs) } });
  const signed = await signedUrl("deliverables", path, 600, { download: `${wedding.code}-kankotri-${opts.locale}.pdf` }).catch(() => null);
  return NextResponse.json({ ok: true, url: signed, bytes: pdf.length, overflowingPages });
}
