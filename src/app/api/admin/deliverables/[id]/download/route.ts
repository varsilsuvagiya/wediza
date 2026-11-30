import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { createServiceClient } from "@/lib/db/service";

/** Redirect to a short-lived signed download URL for a stored deliverable file. */
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/admin/deliverables/[id]/download">) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  const { data } = await (await createClient()).from("deliverables").select("upload:uploads(bucket, path)").eq("id", id).maybeSingle();
  const upload = data?.upload as unknown as { bucket: string; path: string } | null;
  if (!upload) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const { data: signed } = await createServiceClient().storage.from(upload.bucket).createSignedUrl(upload.path, 300, { download: upload.path.split("/").pop() });
  if (!signed?.signedUrl) return NextResponse.json({ error: "server" }, { status: 500 });
  return NextResponse.redirect(signed.signedUrl);
}
