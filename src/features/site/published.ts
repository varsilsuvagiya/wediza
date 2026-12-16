import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "@/lib/db/sql";
import { sign, verify } from "@/lib/tokens";
import type { ResolvedConfig, SiteLocale, WeddingData } from "@/templates/engine/types";

/**
 * v1 (legacy layout): photo and music URLs are stored in `data`.
 * v2 (R2 layout): `data` holds `upload:<id>` references and `assets` lists the ids that were published; the page turns them into
 * media URLs when it renders, so the media address can change without republishing.
 */
export type SiteSnapshot = { v: 1 | 2; config: ResolvedConfig; data: WeddingData; languages: SiteLocale[]; primary: SiteLocale; assets?: string[] };

export type PublishedSite = {
  id: string;
  slug: string;
  visibility: "public" | "unlisted" | "password";
  passwordHash: string | null;
  expiresAt: string | null;
  publishedAt: string;
  snapshot: SiteSnapshot;
};

export const siteTag = (slug: string) => `wedding:${slug}`;

/**
 * Published site by slug, cached until the next publish/unpublish (updateTag).
 * Request-time checks (expiry, password cookie) happen outside the cache.
 */
export async function getPublishedSite(slug: string): Promise<PublishedSite | null> {
  "use cache";
  cacheTag(siteTag(slug));
  cacheLife("days");
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 60) return null;
  if (!process.env.DATABASE_URL) return null;
  const [data] = await sql<{ id: string; slug: string | null; visibility: PublishedSite["visibility"]; password_hash: string | null; expires_at: string | null; published_at: string | null; published_snapshot: unknown }[]>`
    select id, slug, visibility, password_hash, expires_at, published_at, published_snapshot
    from weddings where slug = ${slug} and published_at is not null and deleted_at is null`;
  if (!data?.published_snapshot || !data.published_at) return null;
  return {
    id: data.id,
    slug: data.slug!,
    visibility: data.visibility,
    passwordHash: data.password_hash,
    expiresAt: data.expires_at,
    publishedAt: data.published_at,
    snapshot: data.published_snapshot as SiteSnapshot,
  };
}

export function isExpired(site: PublishedSite, now = Date.now()): boolean {
  return !!site.expiresAt && new Date(site.expiresAt).getTime() < now;
}

// ───────────── password unlock cookie ─────────────

const cookieName = (slug: string) => `wz_unlock_${slug}`;
/** Changing the password changes the fingerprint, which invalidates existing unlock cookies. */
const fingerprint = (hash: string) => createHash("sha256").update(hash).digest("base64url").slice(0, 16);

export async function isUnlocked(site: PublishedSite): Promise<boolean> {
  if (site.visibility !== "password") return true;
  if (!site.passwordHash) return false;
  const secret = process.env.TOKEN_SECRET;
  if (!secret) return false;
  const value = (await cookies()).get(cookieName(site.slug))?.value;
  return !!value && verify(value, secret) === `${site.slug}:${fingerprint(site.passwordHash)}`;
}

export async function setUnlockCookie(site: PublishedSite): Promise<void> {
  const secret = process.env.TOKEN_SECRET;
  if (!secret || !site.passwordHash) throw new Error("TOKEN_SECRET not configured");
  const ttl = 60 * 60 * 24 * 60;
  (await cookies()).set(cookieName(site.slug), sign(`${site.slug}:${fingerprint(site.passwordHash)}`, secret, ttl), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: `/w/${site.slug}`,
    maxAge: ttl,
  });
}
