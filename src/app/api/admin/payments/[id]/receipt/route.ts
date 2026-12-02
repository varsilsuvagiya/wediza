import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { renderPdf } from "@/lib/pdf";
import { sign } from "@/lib/tokens";

export const maxDuration = 60;

/** Render a payment receipt to PDF on demand. */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/admin/payments/[id]/receipt">) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (!process.env.TOKEN_SECRET) return NextResponse.json({ error: "TOKEN_SECRET not configured" }, { status: 500 });

  const [p] = await sql<{ receipt_no: string | null; status: string }[]>`select receipt_no, status::text as status from payments where id = ${id}`;
  if (!p || !["captured", "partially_refunded", "refunded"].includes(p.status)) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const origin = process.env.PDF_RENDER_ORIGIN || request.nextUrl.origin;
  try {
    const { pdf } = await renderPdf(`${origin}/print/receipt/${id}?t=${encodeURIComponent(sign(`receipt:${id}`, process.env.TOKEN_SECRET, 300))}`);
    return new NextResponse(new Uint8Array(pdf), {
      headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${p.receipt_no ?? "receipt"}.pdf"`, "Cache-Control": "private, no-store" },
    });
  } catch (e) {
    console.error("[receipt] render failed:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "render_failed" }, { status: 500 });
  }
}
