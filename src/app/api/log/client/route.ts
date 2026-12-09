import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { log } from "@/lib/log";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp } from "@/lib/request";

const MAX_BYTES = 8 * 1024;

const reportSchema = z.object({
  message: z.string().max(2000),
  stack: z.string().max(6000).optional(),
  digest: z.string().max(100).optional(),
  boundary: z.enum(["admin", "marketing", "sites", "form", "global"]),
  path: z.string().max(500).optional(),
});

const noStore = { "Cache-Control": "no-store" };

/**
 * Client-side React errors from the error.tsx / global-error.tsx boundaries.
 * Public, so: small bodies only, per-IP and global rate limits, schema-checked, redacted like every log row.
 * Always answers 204 (or 429) so it can't be used to probe anything.
 */
export async function POST(request: NextRequest) {
  const ip = (await clientIp()) ?? "unknown";
  const [perIp, global] = await Promise.all([rateLimit("client-log", ip, 10, "1 m"), rateLimit("client-log-all", "all", 300, "1 m")]);
  if (!perIp.success || !global.success) return new NextResponse(null, { status: 429, headers: noStore });

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return new NextResponse(null, { status: 413, headers: noStore });
  const text = await request.text().catch(() => "");
  if (text.length > MAX_BYTES) return new NextResponse(null, { status: 413, headers: noStore });

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return new NextResponse(null, { status: 400, headers: noStore });
  }
  const r = reportSchema.safeParse(body);
  if (!r.success) return new NextResponse(null, { status: 400, headers: noStore });

  const err = Object.assign(new Error(r.data.message || "Client error"), { stack: r.data.stack, digest: r.data.digest });
  err.name = "ClientError";
  log.error("error.client", { error: err, meta: { boundary: r.data.boundary, page: r.data.path ?? null, digest: r.data.digest ?? null } });
  return new NextResponse(null, { status: 204, headers: noStore });
}
