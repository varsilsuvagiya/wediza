import type { FontKey, Typography } from "../../engine/types";

/**
 * How wide a name is, worked out before the page is sent. Names shrink to the width of the doorway; with the width known on the server the
 * right size is in the HTML and nothing jumps while the page loads.
 *
 * Letter widths in 1/100 of the font size, measured in Chromium: Pinyon Script (Latin), Rasa 500 (Gujarati), Tiro Devanagari (Hindi).
 * The second list holds consonants that lose their stem before another consonant. Checked against 40 names per language.
 */
const table = (s: string) => new Map(Array.from(s.matchAll(/(\D)(\d+)/gu), (m) => [m[1], Number(m[2])] as const));
const FULL = table(
  "A80B80C63D79E49F61G53H85I65J60K84L75M94N72O55P63Q70R86S51T55U50V50W84X85Y63Z78a42b38c33d44e32f33g45h44i22j19k42l22m70n51o37p42q46r33s29t21u43v40w56x44y44z34 25.20,18-34'19’16&77(34)41" +
    "અ75આ100ઇ52ઈ52ઉ57ઊ75ઋ71ઍ75એ75ઐ75ઑ100ઓ100ઔ100ક46ખ66ગ57ઘ53ઙ52ચ56છ58જ61ઝ62ઞ64ટ45ઠ46ડ44ઢ48ણ73ત51થ52દ42ધ49ન49પ51ફ46બ65ભ65મ54ય51ર42લ55ળ63વ50શ62ષ52સ63હ52ૐ91ઃ19ા25િ24ી25ુ4ૉ25ો25ૌ25" +
    "अ79आ105इ53ई53उ57ऊ76ऋ81ऍ56ए56ऐ56ऑ105ओ105औ105क76ख82ग58घ62ङ65च68छ75ज74झ76ञ78ट54ठ58ड58ढ56ण71त57थ65द53ध65न57प56फ77ब60भ72म61य58र39ल69ळ73व60श71ष57स68ह53ॐ99ः26ा27ि27ी27ु3ू5ृ8ॉ27ो27ौ27",
);
const HALF = table("ક27ખ42ગ32ઘ28ચ32જ49ઞ40ણ46ત22થ31ધ29ન18પ17બ32ભ39મ23ય26લ30ળ36વ25શ37ષ27સ35क55ख57ग31घ38च44ज50झ51ञ56ण47त28थ41ध43न33प31फ57ब34भ46म35य31ल45ळ58व34श46ष34स40");
const JOIN = /[\u0acd\u094d]/;
const RA = /[રर]/;

/** width of a text in em, a little on the safe side */
export function em(text: string): number {
  const c = Array.from(text.normalize("NFC"));
  let w = 0;
  c.forEach((ch, i) => {
    const joined = !!c[i + 1] && JOIN.test(c[i + 1]) && !!c[i + 2], afterJoin = !!c[i - 1] && JOIN.test(c[i - 1]);
    if (RA.test(ch) && (joined || afterJoin)) return; // written above or below its neighbour
    w += (joined && !RA.test(c[i + 2]) ? HALF.get(ch) : undefined) ?? FULL.get(ch) ?? (/\p{M}/u.test(ch) ? 0 : 60);
  });
  return (w / 100) * 1.04;
}

export type Script = "en" | "gu" | "hi";
/** the script a text is written in, whatever the language of the page is */
export const scriptOf = (text: string): Script => (/[\u0a80-\u0aff]/.test(text) ? "gu" : /[\u0900-\u097f]/.test(text) ? "hi" : "en");

/** Letters and vowel signs that hang below the line; the "and" under the first name moves down a little for them. */
const TAIL = /[fgjpqyz\u0ac1-\u0ac4\u0941-\u0944]/;

/** Longest line that still reads at 36 px in the doorway of a 390 px phone (252 px wide); a longer name with a space takes two lines. */
const MAX_LINE = 7;
/** Longest "A & B" on one line of the landscape doorway; anything longer is stacked. */
const MAX_PAIR = 12.5;

function lines(name: string): string[] {
  const words = name.trim().split(/\s+/);
  if (words.length < 2 || em(name) <= MAX_LINE) return [words.join(" ")];
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  return cuts.reduce((best, cut) => (Math.max(...cut.map(em)) < Math.max(...best.map(em)) ? cut : best));
}

export type NameFit = { script: Script; a: string[]; b: string[]; /** Too long for one line on a landscape screen. */ stacked: boolean; vars: Record<string, string> };

/** The two names cut into lines, and their widths as CSS variables for the size rules in meenakari.css. */
export function fitNames(a: string, b: string): NameFit {
  const script = scriptOf(a + b), A = lines(a), B = lines(b), pair = em(a) + em(b) + (script === "en" ? 0.9 : 1.15);
  const n = (v: number) => String(Math.max(0.5, Math.round(v * 100) / 100));
  return {
    script,
    a: A,
    b: B,
    stacked: pair > MAX_PAIR,
    vars: {
      "--fit": n(Math.max(...[...A, ...B].map(em))),
      "--pair": n(pair),
      "--solo": n(Math.max(em(a), em(b))),
      "--rows": String(A.length + B.length),
      ...(TAIL.test(A[A.length - 1]) ? { "--tail": "1" } : {}),
    },
  };
}

/** How much wider than the three measured fonts the other fonts of the editor run. */
const LATIN: Partial<Record<FontKey, number>> = { pinyon: 1, "instrument-serif": 1, "great-vibes": 1.1, "libre-caslon-display": 1.1, rasa: 1.2, cormorant: 1.22, "cormorant-infant": 1.22, italiana: 1.26, jost: 1.26, newsreader: 1.28, "young-serif": 1.55, cinzel: 1.62, "ibm-plex-mono": 1.7 };
const GUJARATI: Partial<Record<FontKey, number>> = { rasa: 1, "mukta-vaani": 1.2, "hind-vadodara": 1.25 };
const HINDI: Partial<Record<FontKey, number>> = { "tiro-devanagari": 1, hind: 1, yatra: 1.02 };
/** Fonts with letters so tall that the second name needs more room below the "and", in parts of the letter size. */
const AIR: Partial<Record<FontKey, number>> = { "great-vibes": 0.12, "mukta-vaani": 0.1, "noto-serif-gujarati": 0.14, "hind-vadodara": 0.24 };

/**
 * Width of a date or time in em, in the fonts of this project, for the places that have no room for a second line. In Gilda Display a letter is
 * 0.57 em wide on average and a figure 0.52; most other heading fonts run up to 8 % wider. Gujarati and Hindi use the same fonts as the names.
 */
const HEADING: Partial<Record<FontKey, number>> = { gilda: 1, prata: 1.1, "young-serif": 1.12, cinzel: 1.17 };
export function dateWidth(text: string, t: Typography): number {
  const script = scriptOf(text);
  if (script !== "en") return em(text) * (script === "gu" ? (GUJARATI[t.gu] ?? 1.36) : (HINDI[t.hi] ?? 1.06));
  return Array.from(text).reduce((w, c) => w + (/\p{L}/u.test(c) ? 0.57 : /\d/.test(c) ? 0.52 : 0.28), 0) * (HEADING[t.display] ?? 1.08);
}

/** Letter widths of Lora, the text font of the design, in 1/100 of the font size; a figure is 0.56 wide. */
const LORA = table("a52b58c53d60e54f34g55h60i28j26k54l27m89n61o59p60q58r43s46t39u60v51w80x53y53z51A63B62C70D75E62F55G76H78I34J37K68L58M92N76O79P61Q80R63S57T64U75V65W100X65Y63Z61 26,25.25&70'21-49(31)31/69");
/** The other text fonts of the editor against Lora; what is missing here is at most 3 % off. */
const BODY: Partial<Record<FontKey, number>> = { "instrument-serif": 0.75, "libre-caslon-display": 0.82, pinyon: 0.83, "great-vibes": 0.85, rasa: 0.86, cormorant: 0.87, "cormorant-infant": 0.9, italiana: 0.92, jost: 0.92, newsreader: 0.94, "antic-didone": 0.95, prata: 1.06, "young-serif": 1.13, cinzel: 1.17, "ibm-plex-mono": 1.25 };

/** Width of a line of text in em, in the text fonts of this project. */
function textWidth(text: string, t: Typography): number {
  return Array.from(text.matchAll(/[\u0900-\u0aff]+|[^\u0900-\u0aff]+/g), ([part]) => {
    const script = scriptOf(part);
    if (script !== "en") return em(part) * (script === "gu" ? (GUJARATI[t.gu] ?? 1.36) : (HINDI[t.hi] ?? 1.06));
    return Array.from(part).reduce((w, c) => w + (LORA.get(c) ?? 56) / 100, 0) * (BODY[t.body] ?? 1.02);
  }).reduce((a, b) => a + b, 0);
}

/** Room for the place on the narrowest phone, in em; it may take two lines. */
const PLACE_LINE = 13.6;

/**
 * Venue and town below the date. When both together need more than two lines the town goes, and a venue that is still too long ends in
 * "…": the venue section has the full address. `width` tells meenakari.css whether a second line is needed on this screen.
 */
export function fitPlace(venue: string, city: string, t: Typography): { text: string; width: number } {
  const rows = (text: string) => {
    let n = 1, x = 0;
    for (const word of text.split(/\s+/)) {
      const w = textWidth(word, t);
      if (x && x + 0.26 + w > PLACE_LINE) { n++; x = w; } else x += (x ? 0.26 : 0) + w;
    }
    return n;
  };
  const words = (venue || city).trim().split(/\s+/);
  let text = [venue.trim(), city.trim()].filter(Boolean).join(", ");
  if (rows(text) > 2) text = words.join(" ");
  while (rows(text) > 2 && words.length > 1) { words.pop(); text = `${words.join(" ").replace(/[\s,.&-]+$/, "")}…`; }
  return { text, width: Math.round(textWidth(text, t) * 100) / 100 };
}

/** Style rules for a project that chose other fonts for the names; empty with the fonts of the design. */
export function fontFactors(t: Typography): string {
  const l = LATIN[t.script] ?? 1.46, g = GUJARATI[t.gu] ?? 1.36, h = HINDI[t.hi] ?? 1.06;
  const width = l === 1 && g === 1 && h === 1 ? "" : `.w-site{--mee-fl:${l};--mee-fg:${g};--mee-fh:${h}}`;
  const air = ([["en", t.script], ["gu", t.gu], ["hi", t.hi]] as const).map(([script, font]) => (AIR[font] ? `.mee-names[data-script=${script}]{--air:${AIR[font]}}` : ""));
  return width + air.join("");
}
