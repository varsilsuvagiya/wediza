/**
 * Browser helpers for short-lived signed links (5 minutes on R2). A long page (a preview a customer reads for ten minutes,
 * lazy images far down) must not break when a link expires, so expired links are swapped for fresh ones in place.
 * Pure DOM and string work, no imports: loaded as-is by the tests.
 */

/** When a presigned URL stops working (ms since 1970), read from its own query. null when it is not a presigned URL. */
export function linkExpiry(url: string): number | null {
  try {
    const q = new URL(url).searchParams;
    const date = q.get("X-Amz-Date"); // 20261211T120000Z
    const secs = Number(q.get("X-Amz-Expires"));
    const m = date && /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/.exec(date);
    if (!m || !Number.isFinite(secs)) return null;
    return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) + secs * 1000;
  } catch {
    return null;
  }
}

/** True when the link is expired or about to be (default: within 45 seconds). */
export function isStale(url: string, now = Date.now(), marginMs = 45_000): boolean {
  const exp = linkExpiry(url);
  return exp !== null && exp - marginMs <= now;
}

/** Same object, whatever the signature: origin + path. */
export function linkKey(url: string): string | null {
  try {
    const u = new URL(url, typeof location === "undefined" ? undefined : location.href);
    return u.origin + u.pathname;
  } catch {
    return null;
  }
}

export function toFreshMap(urls: string[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const u of urls) {
    const k = linkKey(u);
    if (k) map.set(k, u);
  }
  return map;
}

const URL_IN_STYLE = /url\((['"]?)(https?:[^'")]+)\1\)/g;

/** Replace stale links inside a CSS value (background-image and friends). Returns null when nothing changed. */
export function freshenStyle(style: string, fresh: Map<string, string>, now = Date.now()): string | null {
  let changed = false;
  const out = style.replace(URL_IN_STYLE, (whole, q: string, url: string) => {
    const decoded = url.replace(/&amp;/g, "&");
    const key = linkKey(decoded);
    const replacement = key ? fresh.get(key) : undefined;
    if (!replacement || replacement === decoded || !isStale(decoded, now)) return whole;
    changed = true;
    return `url(${q}${replacement}${q})`;
  });
  return changed ? out : null;
}

/**
 * Swap stale links under `root`. Images that already loaded are left alone (they are in memory; swapping would only flicker).
 * Background images are preloaded first so the picture never blinks off. Returns how many links were replaced.
 */
export function applyFreshLinks(root: ParentNode, fresh: Map<string, string>, now = Date.now()): number {
  let swapped = 0;
  for (const el of Array.from(root.querySelectorAll<HTMLElement>("img[src], source[src], audio[src], video[src], track[src]"))) {
    const src = el.getAttribute("src")!;
    const key = linkKey(src);
    const replacement = key ? fresh.get(key) : undefined;
    if (!replacement || replacement === src || !isStale(src, now)) continue;
    if (el instanceof HTMLImageElement && el.complete && el.naturalWidth > 0) continue; // already showing: nothing to repair
    el.setAttribute("src", replacement);
    swapped++;
  }
  for (const el of Array.from(root.querySelectorAll<HTMLElement>('[style*="url("]'))) {
    const next = freshenStyle(el.getAttribute("style") ?? "", fresh, now);
    if (next === null) continue;
    const urls = [...next.matchAll(URL_IN_STYLE)].map((m) => m[2]);
    const probe = new Image();
    probe.onload = probe.onerror = () => el.setAttribute("style", next);
    probe.src = urls[0];
    swapped++;
  }
  return swapped;
}
