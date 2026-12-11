/**
 * Where browsers fetch published media from. The published snapshot stores asset ids only, so the address can change
 * (a custom domain later, or the Next.js fallback) without republishing anything.
 *   MEDIA_BASE_URL   the Cloudflare Worker, e.g. https://wediza-media.<account>.workers.dev
 *   unset            this site's own /media gateway (same rules, but the bytes pass through Vercel)
 */
type Env = Record<string, string | undefined>;

export function mediaBase(env: Env = process.env): string {
  const own = env.MEDIA_BASE_URL?.trim().replace(/\/+$/, "");
  if (own) return own;
  return `${(env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001").replace(/\/+$/, "")}/media`;
}

export function mediaUrl(slug: string, assetId: string, token?: string | null, env: Env = process.env): string {
  return `${mediaBase(env)}/w/${encodeURIComponent(slug)}/${encodeURIComponent(assetId)}${token ? `?t=${encodeURIComponent(token)}` : ""}`;
}
