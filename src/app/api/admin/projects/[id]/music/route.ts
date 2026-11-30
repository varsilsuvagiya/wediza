import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { createClient } from "@/lib/db/server";
import { createServiceClient } from "@/lib/db/service";
import { audit } from "@/lib/audit";

const MAX = 10 * 1024 * 1024;

/** MP3: ID3 tag or an MPEG audio frame sync. */
function isMp3(b: Uint8Array): boolean {
  if (b.length < 3) return false;
  if (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) return true; // "ID3"
  return b[0] === 0xff && (b[1] & 0xe0) === 0xe0;
}

/** Upload background music for a wedding site (admin only). Stored in the public bucket. */
export async function POST(request: NextRequest, ctx: RouteContext<"/api/admin/projects/[id]/music">) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  if (!z.string().uuid().safeParse(id).success) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  const { data: wedding } = await (await createClient()).from("weddings").select("id").eq("id", id).is("deleted_at", null).maybeSingle();
  if (!wedding) return NextResponse.json({ error: "not_found" }, { status: 404 });
  if (Number(request.headers.get("content-length") ?? 0) > MAX + 64 * 1024) return NextResponse.json({ error: "too_large" }, { status: 413 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0 || file.size > MAX) return NextResponse.json({ error: "too_large" }, { status: 413 });
  const buf = new Uint8Array(await file.arrayBuffer());
  if (!isMp3(buf)) return NextResponse.json({ error: "unsupported_type" }, { status: 415 });

  const path = `w/${id}/music-${crypto.randomUUID()}.mp3`;
  const { error } = await createServiceClient().storage.from("wedding-public").upload(path, buf, { contentType: "audio/mpeg", cacheControl: "31536000" });
  if (error) return NextResponse.json({ error: "server" }, { status: 500 });

  await audit({ actorId: admin.userId, actorType: "admin", action: "site.music", entity: "weddings", entityId: id });
  return NextResponse.json({ path });
}
