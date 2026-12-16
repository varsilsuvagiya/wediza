import { NextResponse, type NextRequest } from "next/server";
import { loadFormByToken } from "@/features/inquiries/public";
import { completeDirectUpload } from "@/features/inquiries/direct-upload";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp } from "@/lib/request";

export const maxDuration = 60; // the photo is read back, checked and re-encoded

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Step 2: the file is in the store; verify what it really is, then keep it. See features/inquiries/direct-upload.ts. */
export async function POST(request: NextRequest, ctx: RouteContext<"/api/f/[token]/upload/complete">) {
  const { token } = await ctx.params;
  const ip = (await clientIp()) ?? "unknown";
  if (!(await rateLimit("form-upload", `${ip}:${token.slice(0, 12)}`, 40, "10 m")).success) return json({ error: "rate_limited" }, 429);
  const form = await loadFormByToken(token);
  if (form.state !== "open") return json({ error: "invalid" }, 404);
  const body: unknown = await request.json().catch(() => null);
  const r = await completeDirectUpload(form, body);
  return r.ok ? json({ id: r.id, url: r.url }) : json({ error: r.error }, r.status);
}
