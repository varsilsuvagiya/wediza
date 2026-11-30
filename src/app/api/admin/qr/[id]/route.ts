import { NextResponse, type NextRequest } from "next/server";
import QRCode from "qrcode";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { site } from "@/lib/site";

/** QR code for a published wedding site. ?format=svg|png, &download=1 to save. */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/admin/qr/[id]">) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  const { data } = await (await createClient()).from("weddings").select("slug, code").eq("id", id).maybeSingle();
  if (!data?.slug) return NextResponse.json({ error: "not_published" }, { status: 404 });

  const url = `${site.url}/w/${data.slug}`;
  const format = request.nextUrl.searchParams.get("format") === "png" ? "png" : "svg";
  const disposition = request.nextUrl.searchParams.get("download") ? `attachment; filename="${data.slug}-qr.${format}"` : "inline";
  const headers = { "Content-Disposition": disposition, "Cache-Control": "private, no-store" };

  if (format === "png") {
    const png = await QRCode.toBuffer(url, { type: "png", width: 1200, margin: 2, errorCorrectionLevel: "M" });
    return new NextResponse(new Uint8Array(png), { headers: { ...headers, "Content-Type": "image/png" } });
  }
  const svg = await QRCode.toString(url, { type: "svg", margin: 2, errorCorrectionLevel: "M" });
  return new NextResponse(svg, { headers: { ...headers, "Content-Type": "image/svg+xml" } });
}
