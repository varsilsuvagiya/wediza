import type { CSSProperties } from "react";
import type { FontKey, TemplateConfig } from "../../engine/types";

/** Font family names, as in src/fonts/templates.css (a test keeps the two equal). */
export const fontNames: Record<FontKey, string> = {
  "cormorant": "Cormorant Garamond",
  "cinzel": "Cinzel",
  "marcellus": "Marcellus",
  "italiana": "Italiana",
  "playfair": "Playfair Display",
  "bodoni": "Bodoni Moda",
  "fraunces": "Fraunces",
  "rozha": "Rozha One",
  "great-vibes": "Great Vibes",
  "pinyon": "Pinyon Script",
  "instrument": "Instrument Sans",
  "jost": "Jost",
  "manrope": "Manrope",
  "lora": "Lora",
  "noto-serif-gujarati": "Noto Serif Gujarati",
  "mukta-vaani": "Mukta Vaani",
  "hind-vadodara": "Hind Vadodara",
  "noto-serif-devanagari": "Noto Serif Devanagari",
  "tiro-devanagari": "Tiro Devanagari Hindi",
  "hind": "Hind",
  "yatra": "Yatra One",
  "gloock": "Gloock",
  "rasa": "Rasa",
  "prata": "Prata",
  "gilda": "Gilda Display",
  "libre-caslon-display": "Libre Caslon Display",
  "rufina": "Rufina",
  "cormorant-infant": "Cormorant Infant",
  "dm-sans": "DM Sans",
  "instrument-serif": "Instrument Serif",
  "newsreader": "Newsreader",
  "castoro": "Castoro",
  "noto-serif-display": "Noto Serif Display",
  "inter": "Inter",
  "young-serif": "Young Serif",
  "figtree": "Figtree",
  "antic-didone": "Antic Didone",
  "hanken-grotesk": "Hanken Grotesk",
  "ibm-plex-mono": "IBM Plex Mono",
};

/**
 * Font stacks of a card: Latin, Gujarati, Hindi, then a system font. The site-wide --wf-* variables each end in a
 * generic family, so there Hindi text stops at the system font before it reaches the chosen Hindi font.
 */
export function cardFonts({ typography: t }: Pick<TemplateConfig, "typography">): CSSProperties {
  const stack = (...keys: FontKey[]) => [...keys.map((k) => `"${fontNames[k]}"`), "serif"].join(", ");
  return {
    "--w-font-display": stack(t.display, t.gu, t.hi),
    "--w-font-body": stack(t.body, t.gu, t.hi),
    "--w-font-script": stack(t.script, t.display, t.gu, t.hi),
    fontFamily: "var(--w-font-body)",
  } as CSSProperties;
}
