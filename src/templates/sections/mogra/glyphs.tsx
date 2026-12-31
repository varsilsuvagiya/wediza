import type { WeddingEventData } from "../../engine/types";

/* Small line drawings for the celebrations and the phases of the moon for the rituals. All drawn here. */

const GLYPHS = {
  haldi: "M7 20h26c0 8-6 13-13 13S7 28 7 20ZM12 36h16M13 20c0-4 3-7 7-7s7 3 7 7M20 13V7M14 11l-3-4M26 11l3-4",
  mehndi: "M20 35C9 31 6 20 9 8c12 2 20 10 11 27ZM20 35C18 24 14 16 9 8M17 24l-6-1M19 29l6-5M14 18l5-3",
  music: "M9 31a4 3.5 0 1 0 8 0a4 3.5 0 1 0-8 0ZM25 28a4 3.5 0 1 0 8 0a4 3.5 0 1 0-8 0ZM17 31V10l16-4v22M17 16l16-4",
  dhol: "M10 12c7-3 13-3 20 0c3 5 3 11 0 16c-7 3-13 3-20 0c-3-5-3-11 0-16ZM10 12c3 5 3 11 0 16M30 12c-3 5-3 11 0 16M12 13l8 14 8-14M12 27l8-14 8 14",
  mandap: "M5 34h30M9 34V16M31 34V16M6 16h28L20 5 6 16ZM20 5V2M20 33c-5 0-6-4-4-8 1 2 2 2 2 0 0-3 2-5 2-6 3 4 6 6 6 9 0 3-2 5-6 5Z",
  garland: "M8 6c-4 16 2 27 12 29C30 33 36 22 32 6M20 35l-4 4M20 35l4 4M8 14a2.5 2.5 0 1 0 .1 0M11 24a2.5 2.5 0 1 0 .1 0M32 14a2.5 2.5 0 1 0 .1 0M29 24a2.5 2.5 0 1 0 .1 0M20 31a3.5 3.5 0 1 0 .1 0",
  kalash: "M14 17h12M15 17c-6 4-9 8-7 12s6 6 12 6s10-2 12-6s-1-8-7-12M17 17v-3h6v3M20 14c-2-4-2-6 0-9c2 3 2 5 0 9ZM20 14c-4-1-7-3-8-6c4 0 6 2 8 6ZM20 14c4-1 7-3 8-6c-4 0-6 2-8 6ZM10 27h20",
  diya: "M6 24h28c-2 7-8 10-14 10S8 31 6 24ZM20 24c-4 0-6-3-4-7c2-3 3-5 4-10c1 5 6 8 6 12c0 3-2 5-6 5Z",
} as const;
export type GlyphName = keyof typeof GLYPHS;

const BY_KIND: Record<string, GlyphName> = { haldi: "haldi", mehndi: "mehndi", garba: "music", sangeet: "music", ceremony: "mandap", reception: "garland" };
/** Events the family named themselves get the drawing their name asks for, otherwise a diya. */
const BY_NAME: [RegExp, GlyphName][] = [
  [/haldi|pithi|turmeric|પીઠી|हल्दी|पीठी/i, "haldi"],
  [/me[hn]+[ea]*n?di|henna|મહેંદી|મેંદી|मेहंदी|मेंहदी/i, "mehndi"],
  [/garba|dandiya|raas|sangeet|music|dance|cocktail|ગરબા|રાસ|સંગીત|गरबा|डांडिया|संगीत/i, "music"],
  [/baraat|\bjaan\b|dhol|varghodo|જાન|વરઘોડો|बारात/i, "dhol"],
  [/mameru|matli|muhurat|kumbh|puja|pooja|મામેરું|માટલી|મુહૂર્ત|પૂજા|मुहूर्त|पूजा/i, "kalash"],
  [/wedding|vivah|lagna?|phera|hasta|લગ્ન|વિવાહ|ફેરા|विवाह|फेरे|शादी/i, "mandap"],
  [/reception|engagement|sagai|ring|varmala|jaimala|સગાઈ|રિસેપ્શન|सगाई|रिसेप्शन/i, "garland"],
];
export const glyphOf = (e: WeddingEventData): GlyphName => BY_KIND[e.kind] ?? BY_NAME.find(([re]) => re.test(`${e.name.en ?? ""} ${e.name.gu ?? ""} ${e.name.hi ?? ""}`))?.[1] ?? "diya";

export function Glyph({ name }: { name: GlyphName }) {
  return (
    <svg className="mgr-glyph" data-glyph={name} viewBox="0 0 40 40" aria-hidden focusable="false" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d={GLYPHS[name]} />
    </svg>
  );
}

/** The lit part of a moon of radius 20 around (0,0). `p` runs from 0 (new) to 1 (full). */
export function litPath(p: number): string {
  if (p >= 0.999) return "M0 -20A20 20 0 0 1 0 20A20 20 0 0 1 0 -20Z";
  const rx = Math.round(Math.abs(1 - 2 * p) * 2000) / 100;
  return `M0 -20A20 20 0 0 1 0 20A${rx} 20 0 0 ${p > 0.5 ? 1 : 0} 0 -20Z`;
}

/** The moon of rite `i` out of `count`: a thin crescent at the first, full at the last. */
export function Phase({ i, count }: { i: number; count: number }) {
  const p = count < 2 ? 1 : 0.2 + (0.8 * i) / (count - 1);
  return (
    <svg className="mgr-phase" data-full={p >= 0.999 || undefined} viewBox="-24 -24 48 48" aria-hidden focusable="false">
      <circle r="20" className="mgr-phase-dark" />
      <path d={litPath(p)} className="mgr-phase-lit" />
    </svg>
  );
}
