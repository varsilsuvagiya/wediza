import { NextResponse, type NextRequest } from "next/server";
import { createServiceClient } from "@/lib/db/service";
import { hashToken, isWellFormedToken } from "@/lib/tokens";

/** Download the Kankotri PDF attached to a preview, via the preview's own token. */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/p/[token]/pdf">) {
  const { token } = await ctx.params;
  if (!isWellFormedToken(token)) return NextResponse.json({ error: "invalid" }, { status: 404 });
  const db = createServiceClient();
  const { data } = await db
    .from("design_revisions")
    .select("revoked_at, expires_at, status, deliverable:deliverables(upload:uploads(bucket, path))")
    .eq("preview_token_hash", hashToken(token))
    .maybeSingle();
  const upload = (data?.deliverable as unknown as { upload: { bucket: string; path: string } | null } | null)?.upload;
  const expired = data?.status !== "approved" && data?.expires_at && new Date(data.expires_at) < new Date();
  if (!data || data.revoked_at || expired || !upload) return NextResponse.json({ error: "invalid" }, { status: 404 });
  const { data: signed } = await db.storage.from(upload.bucket).createSignedUrl(upload.path, 300, { download: "kankotri.pdf" });
  if (!signed?.signedUrl) return NextResponse.json({ error: "server" }, { status: 500 });
  return NextResponse.redirect(signed.signedUrl, { headers: { "Referrer-Policy": "no-referrer" } });
}
