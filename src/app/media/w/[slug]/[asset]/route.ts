import { type NextRequest } from "next/server";
import { getObjectStream } from "@/lib/storage";
import { isR2, logicalPath } from "@/lib/storage-layout";
import { handleMedia } from "../../../../../../workers/media/src/core";

/**
 * Fallback gateway for published media: exactly the Worker's rules (the same module), reading the private published bucket through
 * the S3 API. Use it when MEDIA_BASE_URL is not set; every byte then passes through Vercel, which is why the Worker is preferred.
 *   GET|HEAD /media/w/<slug>/<assetId>[?t=<token>]
 */
async function serve(request: NextRequest, ctx: RouteContext<"/media/w/[slug]/[asset]">) {
  // Published media only lives here in the R2 layout. In the legacy layout there is nothing to serve: say so plainly (404), not 502.
  if (!isR2()) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  const { slug, asset } = await ctx.params;
  const result = await handleMedia(
    {
      method: request.method,
      slug,
      assetId: asset,
      range: request.headers.get("range"),
      ifNoneMatch: request.headers.get("if-none-match"),
      token: request.nextUrl.searchParams.get("t"),
    },
    {
      manifest: async (s) => {
        const o = await getObjectStream("state", `${s}.json`);
        if (!o) return null;
        try {
          return JSON.parse(await new Response(o.body).text());
        } catch {
          return null; // a damaged manifest fails closed
        }
      },
      object: async (key, range) => {
        const path = logicalPath("wedding-public", key);
        return path ? await getObjectStream("wedding-public", path, range) : null;
      },
      signingSecret: process.env.MEDIA_SIGNING_SECRET,
    },
  );
  return new Response(result.body, { status: result.status, headers: result.headers });
}

export { serve as GET, serve as HEAD };
