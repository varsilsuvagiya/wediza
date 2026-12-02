import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { signedUrl } from "@/lib/storage";

/** Redirect to a short-lived signed download URL for a stored deliverable file. */
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/admin/deliverables/[id]/download">) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  const [upload] = await sql<{ bucket: string; path: string }[]>`
    select u.bucket, u.path from deliverables d join uploads u on u.id = d.upload_id where d.id = ${id}`;
  if (!upload) return NextResponse.json({ error: "not_found" }, { status: 404 });

  let url: string;
  try {
    url = await signedUrl(upload.bucket, upload.path, 300, { download: upload.path.split("/").pop() });
  } catch {
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
  return NextResponse.redirect(url);
}
