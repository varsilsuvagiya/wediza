import { readFile } from "node:fs/promises";
import { NextResponse, type NextRequest } from "next/server";
import { getAdmin } from "@/lib/auth";
import { log } from "@/lib/log";
import { ART_HEADER, demoOpen, resolveArtPath, validArtToken } from "@/lib/print-art";
import { artBlocked, recordArtDenied } from "@/lib/security/guard";

const hidden = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" };
const notFound = () => new NextResponse("Not found", { status: 404, headers: hidden });

/**
 * Print-grade Kankotri artwork (also reached through the legacy /templates/<design>/kankotri/<file> URLs).
 * Admin session or the PDF renderer's signed token only; everyone else gets the same 404 as a missing file,
 * so the route reveals nothing about which files exist.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/art/[design]/[file]">) {
  const { design, file } = await ctx.params;
  const allowed = demoOpen() || validArtToken(request.headers.get(ART_HEADER)) || !!(await getAdmin());
  const full = resolveArtPath(design, file);
  if (!allowed || !full) {
    if (!allowed) {
      log.warn("art.denied", { meta: { design, file: file.slice(0, 60) } });
      // Repeated refusals (file-name probing) get the address blocked; a blocked address just sees the same 404.
      if (!(await artBlocked(request))) await recordArtDenied(request, design, file, request.headers.get("x-request-id") ?? undefined);
    }
    return notFound();
  }
  try {
    const bytes = await readFile(full);
    return new NextResponse(new Uint8Array(bytes), { headers: { ...hidden, "Content-Type": "image/webp", "Content-Disposition": "inline" } });
  } catch {
    return notFound();
  }
}
