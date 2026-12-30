import type { FontKey, Typography } from "../../engine/types";

/**
 * How wide a name is, worked out before the page is sent, so names shrink to the panel without any jump while loading.
 * Letter widths in 1/100 of the font size (Pinyon Script, Rasa, Tiro Devanagari), measured for this project (as in the other designs); other fonts scale by a factor.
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

/** The name fonts of the editor against the measured ones. */
const LATIN: Partial<Record<FontKey, number>> = { pinyon: 1, "instrument-serif": 1, "great-vibes": 1.1, "libre-caslon-display": 1.1, rasa: 1.2, cormorant: 1.22, "cormorant-infant": 1.22, italiana: 1.26, jost: 1.26, newsreader: 1.28, "young-serif": 1.55, cinzel: 1.62, "ibm-plex-mono": 1.7 };
const GUJARATI: Partial<Record<FontKey, number>> = { rasa: 1, "noto-serif-gujarati": 1.38, "mukta-vaani": 1.2, "hind-vadodara": 1.25 };
const HINDI: Partial<Record<FontKey, number>> = { "tiro-devanagari": 1, "noto-serif-devanagari": 1.14, hind: 1, yatra: 1.02 };

/** A longer name with a space takes two lines. */
const MAX_LINE = 6;
function lines(name: string): string[] {
  const words = name.trim().split(/\s+/);
  if (words.length < 2 || em(name) <= MAX_LINE) return [words.join(" ")];
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  return cuts.reduce((best, cut) => (Math.max(...cut.map(em)) < Math.max(...best.map(em)) ? cut : best));
}

export type NameFit = { script: Script; a: string[]; b: string[]; vars: Record<string, string> };

/** The two names cut into lines; `--fit` is the widest line in em of the chosen font, `--rows` the number of lines. */
export function fitNames(a: string, b: string, t?: Typography): NameFit {
  const script = scriptOf(a + b), A = lines(a), B = lines(b);
  const factor = script === "en" ? (LATIN[t?.script ?? "italiana"] ?? 1.46) : script === "gu" ? (GUJARATI[t?.gu ?? "noto-serif-gujarati"] ?? 1.36) : (HINDI[t?.hi ?? "noto-serif-devanagari"] ?? 1.06);
  const n = (v: number) => String(Math.max(0.5, Math.round(v * 100) / 100));
  return { script, a: A, b: B, vars: { "--fit": n(Math.max(...[...A, ...B].map(em)) * factor), "--rows": String(A.length + B.length) } };
}
