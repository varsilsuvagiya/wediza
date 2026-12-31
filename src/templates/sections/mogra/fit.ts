/**
 * How wide a name is, worked out before the page is sent, so names shrink into the moon without any jump while loading.
 * Widths in em, a little on the safe side, checked against Marcellus, Noto Serif Gujarati and Noto Serif Devanagari.
 */
const JOIN = /[\u0acd\u094d]/;

/** width of one character in em */
function widthOf(ch: string): number {
  if (/[MW]/.test(ch)) return 0.98;
  if (/[mw]/.test(ch)) return 0.82;
  if (/[IJ]/.test(ch)) return 0.36;
  if (/[ijlft.,']/.test(ch)) return 0.31;
  if (/[A-Z]/.test(ch)) return 0.7;
  if (/[a-z]/.test(ch)) return 0.52;
  if (ch === " ") return 0.25;
  // vowel signs: those written beside their letter take room, those above or below take none
  if (/[\u0abe\u0ac0\u0ac9\u0acb\u0acc\u093e\u0940\u0949\u094b\u094c]/.test(ch)) return 0.32;
  if (/[\u0abf\u093f]/.test(ch)) return 0.3;
  if (/\p{M}/u.test(ch)) return 0;
  return /[\u0a80-\u0aff]/.test(ch) ? 0.74 : 0.66;
}

export function em(text: string): number {
  const c = Array.from(text.normalize("NFC"));
  let w = 0;
  c.forEach((ch, i) => {
    // a consonant joined to the next one is written at about half width
    const joined = !!c[i + 1] && JOIN.test(c[i + 1]) && !!c[i + 2];
    w += widthOf(ch) * (joined ? 0.6 : 1);
  });
  return Math.round(w * 104) / 100;
}

export type Script = "en" | "gu" | "hi";
/** the script a text is written in, whatever the language of the page is */
export const scriptOf = (text: string): Script => (/[\u0a80-\u0aff]/.test(text) ? "gu" : /[\u0900-\u097f]/.test(text) ? "hi" : "en");

/** A longer name with a space takes two lines. */
const MAX_LINE = 5.2;
function lines(name: string): string[] {
  const words = name.trim().split(/\s+/);
  if (words.length < 2 || em(name) <= MAX_LINE) return [words.join(" ")];
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  return cuts.reduce((best, cut) => (Math.max(...cut.map(em)) < Math.max(...best.map(em)) ? cut : best));
}

export type NameFit = { script: Script; a: string[]; b: string[]; vars: Record<string, string> };

/** The two names cut into lines; `--fit` is the widest line in em, `--rows` the number of lines. */
export function fitNames(a: string, b: string): NameFit {
  const A = lines(a), B = lines(b);
  return { script: scriptOf(a + b), a: A, b: B, vars: { "--fit": String(Math.max(0.5, ...[...A, ...B].map(em))), "--rows": String(A.length + B.length) } };
}
