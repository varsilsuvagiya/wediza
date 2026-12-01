import type { CSSProperties } from "react";
import type { FontKey, L10n, PhotoTreatment, ResolvedConfig, SiteLocale, WeddingData } from "./types";

const v = (k: FontKey) => `var(--wf-${k})`;

/**
 * Tokens → CSS custom properties on the site root. Section variants read only these variables,
 * which is what makes mixing variants from different templates work.
 *
 * Font stacks list the Latin font first, then Gujarati and Devanagari fonts: browsers fall back
 * per glyph, so mixed-script text (e.g. "ચિ. Dhruv") renders with the right font for each script.
 */
export function siteStyle(c: ResolvedConfig): CSSProperties {
  const t = c.typography;
  const indic = `${v(t.gu)}, ${v(t.hi)}`;
  return {
    "--w-bg": c.palette.bg,
    "--w-surface": c.palette.surface,
    "--w-text": c.palette.text,
    "--w-muted": c.palette.muted,
    "--w-accent": c.palette.accent,
    "--w-accent2": c.palette.accent2,
    "--w-line": c.palette.line,
    "--w-font-display": `${v(t.display)}, ${indic}, Georgia, serif`,
    "--w-font-body": `${v(t.body)}, ${indic}, system-ui, sans-serif`,
    "--w-font-script": `${v(t.script)}, ${v(t.display)}, ${indic}, cursive`,
    "--w-scale": String(t.scale),
    "--w-radius": { none: "0px", soft: "10px", round: "22px" }[c.radius],
  } as CSSProperties;
}

/** Pick a localized string with sensible fallbacks. */
export function tr(value: L10n | undefined | null, locale: SiteLocale): string {
  if (!value) return "";
  return value[locale] || value.en || value.gu || value.hi || "";
}

/** Date-only "2027-01-23" → localized long date (calendar date, no timezone shift). */
export function longDate(date: string | null, locale: SiteLocale): string {
  if (!date) return "";
  return new Intl.DateTimeFormat(`${locale}-IN`, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

/** ISO timestamp → localized date/time parts in IST. */
export function eventDateParts(iso: string | null, locale: SiteLocale) {
  if (!iso) return null;
  const d = new Date(iso);
  const opt = { timeZone: "Asia/Kolkata" } as const;
  return {
    weekday: new Intl.DateTimeFormat(`${locale}-IN`, { ...opt, weekday: "long" }).format(d),
    day: new Intl.DateTimeFormat(`${locale}-IN`, { ...opt, day: "numeric" }).format(d),
    month: new Intl.DateTimeFormat(`${locale}-IN`, { ...opt, month: "long" }).format(d),
    date: new Intl.DateTimeFormat(`${locale}-IN`, { ...opt, day: "numeric", month: "long", year: "numeric" }).format(d),
    time: new Intl.DateTimeFormat(`${locale}-IN`, { ...opt, hour: "numeric", minute: "2-digit" }).format(d),
  };
}

/** Effective display treatment for one photo (per-photo override, else the site default, else `fallback`). */
export function photoTreatment(data: Pick<WeddingData, "photoTreatment">, url: string | null | undefined, fallback: PhotoTreatment): PhotoTreatment {
  const t = data.photoTreatment;
  if (!t) return fallback;
  return (url && t.byUrl[url]) || t.default;
}

/** Only https URLs are rendered as links/images. Everything else is dropped. */
export function safeUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}
