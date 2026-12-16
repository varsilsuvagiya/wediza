import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { sql } from "@/lib/db/sql";
import { audit } from "@/lib/audit";
import { completeAdminMedia } from "@/features/site/direct-media";

export const maxDuration = 60;

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Admin media upload, step "complete": music and video go straight to private storage. See features/site/direct-media.ts. */
export async function POST(request: NextRequest, ctx: RouteContext<"/api/admin/projects/[id]/media/complete">) {
  const admin = await getAdmin();
  if (!admin) return json({ error: "unauthorized" }, 401);
  const { id } = await ctx.params;
  if (!z.string().uuid().safeParse(id).success) return json({ error: "bad_request" }, 400);
  const [wedding] = await sql`select id from weddings where id = ${id} and deleted_at is null`;
  if (!wedding) return json({ error: "not_found" }, 404);
  const body: unknown = await request.json().catch(() => null);
  const r = await completeAdminMedia(id, body);
  if (!r.ok) return json({ error: r.error }, r.status);
  await audit({ actorId: admin.userId, actorType: "admin", action: "site.media", entity: "weddings", entityId: id, diff: { path: r.path, size: r.size } });
  return json(r);
}
