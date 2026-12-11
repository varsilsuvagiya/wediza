/**
 * Which elements count as Wediza design artwork for the copy deterrent. Everything else (text, forms,
 * links, customer photos, QR codes) keeps normal browser behaviour.
 * Marked explicitly with `data-artwork`, or recognised as a template art file under /templates/.
 */
export function isArtwork(target: unknown): boolean {
  const el = target as Element | null;
  if (!el || typeof el.closest !== "function") return false;
  // Controls stay fully usable even when they sit on top of artwork.
  if (el.closest("input, textarea, select, button, a[href], [contenteditable='true']") && el.tagName !== "IMG") return false;
  if (el.closest("[data-artwork]")) return true;
  const src = el.tagName === "IMG" || el.tagName === "VIDEO" ? (el.getAttribute("src") ?? "") : "";
  // next/image URLs carry the file path URL-encoded in the query string.
  return src.includes("/templates/") || src.includes("%2Ftemplates%2F");
}
