import type { SiteLocale } from "../../engine/types";

const DIGITS: Record<SiteLocale, string> = { en: "0123456789", gu: "૦૧૨૩૪૫૬૭૮૯", hi: "०१२३४५६७८९" };

/** Latin digits in a string → the card language's digits (Gujarati ૦–૯, Devanagari ०–९). */
export function localDigits(s: string, locale: SiteLocale): string {
  if (locale === "en") return s;
  return s.replace(/[0-9]/g, (d) => DIGITS[locale][Number(d)]);
}
