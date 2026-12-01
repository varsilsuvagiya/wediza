import type { FontKey } from "./types";

/** Font names and scripts (no font loading; safe for client components). */
export const fontLabels: Record<FontKey, string> = {
  cormorant: "Cormorant Garamond", cinzel: "Cinzel", marcellus: "Marcellus", italiana: "Italiana", playfair: "Playfair Display",
  bodoni: "Bodoni Moda", fraunces: "Fraunces", rozha: "Rozha One", "great-vibes": "Great Vibes (script)", pinyon: "Pinyon Script (script)",
  instrument: "Instrument Sans", jost: "Jost", manrope: "Manrope", lora: "Lora",
  "noto-serif-gujarati": "Noto Serif Gujarati", "mukta-vaani": "Mukta Vaani", "hind-vadodara": "Hind Vadodara",
  "noto-serif-devanagari": "Noto Serif Devanagari", "tiro-devanagari": "Tiro Devanagari", hind: "Hind", yatra: "Yatra One",
  gloock: "Gloock", prata: "Prata", gilda: "Gilda Display", "libre-caslon-display": "Libre Caslon Display", rufina: "Rufina", "cormorant-infant": "Cormorant Infant", "dm-sans": "DM Sans", "instrument-serif": "Instrument Serif", newsreader: "Newsreader", castoro: "Castoro", "noto-serif-display": "Noto Serif Display", inter: "Inter", "young-serif": "Young Serif", figtree: "Figtree", "antic-didone": "Antic Didone", "hanken-grotesk": "Hanken Grotesk", "ibm-plex-mono": "IBM Plex Mono", rasa: "Rasa (Latin + Gujarati)",
};

export const fontScripts: Record<FontKey, "latin" | "gu" | "hi"> = {
  cormorant: "latin", cinzel: "latin", marcellus: "latin", italiana: "latin", playfair: "latin", bodoni: "latin", fraunces: "latin",
  rozha: "latin", "great-vibes": "latin", pinyon: "latin", instrument: "latin", jost: "latin", manrope: "latin", lora: "latin",
  "noto-serif-gujarati": "gu", "mukta-vaani": "gu", "hind-vadodara": "gu",
  "noto-serif-devanagari": "hi", "tiro-devanagari": "hi", hind: "hi", yatra: "hi",
  gloock: "latin", prata: "latin", gilda: "latin", "libre-caslon-display": "latin", rufina: "latin", "cormorant-infant": "latin", "dm-sans": "latin", "instrument-serif": "latin", newsreader: "latin", castoro: "latin", "noto-serif-display": "latin", inter: "latin", "young-serif": "latin", figtree: "latin", "antic-didone": "latin", "hanken-grotesk": "latin", "ibm-plex-mono": "latin", rasa: "latin",
};

/** Fonts that also cover another script (offered in that script's picker too). */
export const fontAlsoScripts: Partial<Record<FontKey, ("latin" | "gu" | "hi")[]>> = { rasa: ["gu"] };
