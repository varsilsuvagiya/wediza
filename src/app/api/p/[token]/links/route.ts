import { NextResponse, type NextRequest } from "next/server";
import { loadPreview } from "@/features/previews/public";
import { collectUrls } from "@/features/previews/photos";
import { rateLimit } from "@/lib/ratelimit";
import { clientIp } from "@/lib/request";
import { isWellFormedToken } from "@/lib/tokens";

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });

/**
 * Fresh short-lived links for the photos and music of one customer preview, so a page that stays open keeps working.
 * Same access as the preview itself: its own token, not revoked, not expired.
 */
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/p/[token]/links">) {
  const { token } = await ctx.params;
  if (!isWellFormedToken(token)) return json({ error: "invalid" }, 404);
  const ip = (await clientIp()) ?? "unknown";
  if (!(await rateLimit("preview-links", `${ip}:${token.slice(0, 12)}`, 60, "10 m")).success) return json({ error: "rate_limited" }, 429);
  const p = await loadPreview(token);
  if (p.state !== "ok") return json({ error: "invalid" }, 404);
  return json({ urls: collectUrls(p.data) });
}
