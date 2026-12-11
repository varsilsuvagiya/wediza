import { rateLimit } from "@/lib/ratelimit";
import { clientIp } from "@/lib/request";
import { NextResponse, type NextRequest } from "next/server";
import { log } from "@/lib/log";
import { sql } from "@/lib/db/sql";
import { signedUrl } from "@/lib/storage";
import { hashToken, isWellFormedToken } from "@/lib/tokens";

/** Download the Kankotri PDF attached to a preview, via the preview's own token. */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/p/[token]/pdf">) {
  const { token } = await ctx.params;
  if (!isWellFormedToken(token)) return NextResponse.json({ error: "invalid" }, { status: 404 });
  const { success } = await rateLimit("preview-pdf", (await clientIp()) ?? "unknown", 20, "10 m");
  if (!success) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const [data] = await sql<{ revoked_at: string | null; expires_at: string | null; status: string; bucket: string | null; path: string | null }[]>`
    select dr.revoked_at, dr.expires_at, dr.status::text as status, u.bucket, u.path
    from design_revisions dr
    left join deliverables d on d.id = dr.pdf_deliverable_id
    left join uploads u on u.id = d.upload_id
    where dr.preview_token_hash = ${hashToken(token)}`;
  const upload = data?.bucket && data.path ? { bucket: data.bucket, path: data.path } : null;
  const expired = data?.status !== "approved" && data?.expires_at && new Date(data.expires_at) < new Date();
  if (!data || data.revoked_at || expired || !upload) return NextResponse.json({ error: "invalid" }, { status: 404 });
  let url: string;
  try {
    url = await signedUrl(upload.bucket, upload.path, 300, { download: "kankotri.pdf" });
  } catch (e) {
    log.error("storage.sign_failed", { error: e, meta: { bucket: upload.bucket, purpose: "preview_pdf" } });
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
  log.info("preview.pdf_download");
  return NextResponse.redirect(url, { headers: { "Referrer-Policy": "no-referrer" } });
}
