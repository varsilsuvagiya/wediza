import type { WeddingData } from "@/templates/engine/types";

/**
 * Preview snapshots store photos as `upload:<uuid>` references instead of URLs,
 * so nothing private is ever made public and links are freshly signed at view time.
 */
export const photoRef = (id: string | null) => (id ? `upload:${id}` : null);
const refId = (v: string | null | undefined) => (v && v.startsWith("upload:") ? v.slice(7) : null);

/** Upload ids referenced anywhere in the snapshot. */
export function referencedUploads(d: WeddingData): string[] {
  const ids = [
    refId(d.heroImage), refId(d.bride.photo), refId(d.groom.photo), ...d.gallery.map((g) => refId(g.url)),
    ...d.events.map((e) => refId(e.image)),
    ...(d.storyMilestones ?? []).flatMap((m) => m.photos.map((u) => refId(u))),
  ];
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
    events: d.events.map((e) => ({ ...e, image: map(e.image) })),
    storyMilestones: d.storyMilestones?.map((m) => ({ ...m, photos: m.photos.map((u) => map(u)).filter((u): u is string => !!u) })),
    // A published site stores its music as `upload:music-<id>` too (previews keep a ready URL, which passes through).
    music: d.music ? (map(d.music.url) ? { ...d.music, url: map(d.music.url)! } : null) : d.music,
  };
}

/** Every URL a hydrated snapshot points at (for refreshing short-lived links without re-rendering the page). */
export function collectUrls(d: WeddingData): string[] {
  const all = [d.heroImage, d.bride.photo, d.groom.photo, ...d.gallery.map((g) => g.url), ...d.events.map((e) => e.image), ...(d.storyMilestones ?? []).flatMap((m) => m.photos), d.music?.url];
  return [...new Set(all.filter((u): u is string => typeof u === "string" && /^https?:\/\//.test(u)))];
}
