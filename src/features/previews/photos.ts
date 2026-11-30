import type { WeddingData } from "@/templates/engine/types";

/**
 * Preview snapshots store photos as `upload:<uuid>` references instead of URLs,
 * so nothing private is ever made public and links are freshly signed at view time.
 */
export const photoRef = (id: string | null) => (id ? `upload:${id}` : null);
const refId = (v: string | null | undefined) => (v && v.startsWith("upload:") ? v.slice(7) : null);

/** Upload ids referenced anywhere in the snapshot. */
export function referencedUploads(d: WeddingData): string[] {
  const ids = [refId(d.heroImage), refId(d.bride.photo), refId(d.groom.photo), ...d.gallery.map((g) => refId(g.url))];
  return [...new Set(ids.filter((x): x is string => !!x))];
}

/** Replace references with URLs; unknown references are dropped. */
export function hydratePhotos(d: WeddingData, urlFor: (uploadId: string) => string | undefined): WeddingData {
  const map = (v: string | null | undefined) => {
    const id = refId(v);
    return id ? (urlFor(id) ?? null) : (v ?? null);
  };
  return {
    ...d,
    heroImage: map(d.heroImage),
    bride: { ...d.bride, photo: map(d.bride.photo) },
    groom: { ...d.groom, photo: map(d.groom.photo) },
    gallery: d.gallery.map((g) => ({ ...g, url: map(g.url) })).filter((g): g is { url: string } => !!g.url),
  };
}
