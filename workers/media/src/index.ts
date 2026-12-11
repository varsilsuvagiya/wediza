import { handleMedia } from "./core";

/**
 * Cloudflare Worker that serves published wedding media from the PRIVATE `wediza-published` R2 bucket (binding PUBLISHED).
 * The bucket has no public access: this Worker is the only door, and it only opens for assets listed in a wedding's manifest
 * (state/<slug>.json), which publishing writes last and unpublishing deletes first. See docs/MEDIA_R2_ARCHITECTURE.md.
 *
 *   GET|HEAD /w/<slug>/<assetId>[?t=<token>]
 */
interface R2ObjectBodyLike {
  body: ReadableStream<Uint8Array>;
  json(): Promise<unknown>;
}
interface R2BucketLike {
  get(key: string, options?: { range?: { offset: number; length: number } }): Promise<R2ObjectBodyLike | null>;
}
export interface Env {
  PUBLISHED: R2BucketLike;
  /** Secret shared with the Next.js app (MEDIA_SIGNING_SECRET); only password-protected sites need it. */
  MEDIA_SIGNING_SECRET?: string;
}

const gone = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const m = /^\/w\/([^/]+)\/([^/]+)$/.exec(url.pathname);
    if (!m) return gone();
    const result = await handleMedia(
      {
        method: request.method,
        slug: m[1],
        assetId: m[2],
        range: request.headers.get("range"),
        ifNoneMatch: request.headers.get("if-none-match"),
        token: url.searchParams.get("t"),
      },
      {
        // Strongly consistent in R2: a manifest deleted a moment ago is already gone here.
        manifest: async (slug) => {
          const o = await env.PUBLISHED.get(`state/${slug}.json`);
          if (!o) return null;
          try {
            return await o.json();
          } catch {
            return null; // a damaged manifest fails closed
          }
        },
        object: async (key, range) => {
          const o = await env.PUBLISHED.get(key, range ? { range } : undefined);
          return o ? { body: o.body } : null;
        },
        signingSecret: env.MEDIA_SIGNING_SECRET,
      },
    );
    return new Response(result.body, { status: result.status, headers: result.headers });
  },
};

export default worker;
