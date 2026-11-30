/** Build a URL slug like "rahul-weds-priya" from names. ASCII-only; non-Latin names should be given a Latin slug manually. */
export function weddingSlug(groom: string, bride: string): string {
  const clean = (s: string) =>
    s
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  const parts = [clean(groom), clean(bride)].filter(Boolean);
  return parts.length === 2 ? `${parts[0]}-weds-${parts[1]}` : parts.join("");
}
