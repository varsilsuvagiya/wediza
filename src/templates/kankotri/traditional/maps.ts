/**
 * Map links of the kankotri. A place prints a link (and, for the main venue, a QR code) to its location: the map link
 * saved for it when it is a safe https URL, otherwise a Google Maps search for its name and address, so a guest always
 * lands on the place even when no link was pasted. Nothing but https URLs ever reaches an href or a QR code.
 */

export type Place = { mapsUrl?: string | null; name?: string | null; address?: string | null };

const MAX_URL = 2000;

/** The URL itself when it is a well-formed https URL (no credentials, sane length), else null. */
export function safeHttpsUrl(raw: string | null | undefined): string | null {
  const v = (raw ?? "").trim();
  if (!v || v.length > MAX_URL) return null;
  try {
    const u = new URL(v);
    if (u.protocol !== "https:" || u.username || u.password || !u.hostname.includes(".")) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/** A Google Maps search for the place's name and address (Maps' documented, key-free URL). */
export function mapsSearchUrl(name?: string | null, address?: string | null): string | null {
  const q = [name, address]
    .map((s) => (s ?? "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join(", ");
  if (!q) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q.slice(0, 300))}`;
}

/** Where a place's link goes: an override, its saved link, or a search for it. */
export function mapUrlFor(place: Place | null | undefined, override?: string | null): string | null {
  return safeHttpsUrl(override) ?? safeHttpsUrl(place?.mapsUrl) ?? mapsSearchUrl(place?.name, place?.address);
}

/** Two places are the same when their names (or, lacking names, addresses) match, ignoring case and spacing. */
export function samePlace(a: Place | null | undefined, b: Place | null | undefined): boolean {
  const key = (p: Place | null | undefined) => ((p?.name || p?.address || "") as string).toLowerCase().replace(/\s+/g, " ").trim();
  const ka = key(a);
  return !!ka && ka === key(b);
}
