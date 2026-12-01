import {
  Bodoni_Moda, Cinzel, Cormorant_Garamond, Fraunces, Great_Vibes, Hind, Hind_Vadodara, Instrument_Sans, Italiana, Jost, Lora,
  Manrope, Marcellus, Mukta_Vaani, Noto_Serif_Devanagari, Noto_Serif_Gujarati, Pinyon_Script, Playfair_Display, Rozha_One,
  Tiro_Devanagari_Hindi, Yatra_One, Gloock, Rasa, Prata, Gilda_Display, Libre_Caslon_Display, Rufina, Cormorant_Infant, DM_Sans, Instrument_Serif, Newsreader, Castoro, Noto_Serif_Display, Inter, Young_Serif, Figtree, Antic_Didone, Hanken_Grotesk, IBM_Plex_Mono,
} from "next/font/google";

/*
 * All template fonts. next/font self-hosts them; @font-face rules are emitted for each,
 * but browsers only download a font file when text actually uses it.
 * Only the most common ones are preloaded.
 */
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--wf-cormorant", preload: false });
const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "600"], variable: "--wf-cinzel", preload: false });
const marcellus = Marcellus({ subsets: ["latin"], weight: "400", variable: "--wf-marcellus", preload: false });
const italiana = Italiana({ subsets: ["latin"], weight: "400", variable: "--wf-italiana", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--wf-playfair", preload: false });
const bodoni = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], variable: "--wf-bodoni", preload: false });
const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], variable: "--wf-fraunces", preload: false });
const rozha = Rozha_One({ subsets: ["latin", "devanagari"], weight: "400", variable: "--wf-rozha", preload: false });
const greatVibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--wf-great-vibes", preload: false });
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--wf-pinyon", preload: false });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--wf-instrument", preload: false });
const jost = Jost({ subsets: ["latin"], variable: "--wf-jost", preload: false });
const manrope = Manrope({ subsets: ["latin"], variable: "--wf-manrope", preload: false });
const lora = Lora({ subsets: ["latin"], style: ["normal", "italic"], variable: "--wf-lora", preload: false });
const notoGu = Noto_Serif_Gujarati({ subsets: ["gujarati"], weight: ["400", "600"], variable: "--wf-noto-serif-gujarati", preload: false });
const muktaVaani = Mukta_Vaani({ subsets: ["gujarati"], weight: ["400", "600"], variable: "--wf-mukta-vaani", preload: false });
const hindVadodara = Hind_Vadodara({ subsets: ["gujarati"], weight: ["400", "600"], variable: "--wf-hind-vadodara", preload: false });
const notoHi = Noto_Serif_Devanagari({ subsets: ["devanagari"], weight: ["400", "600"], variable: "--wf-noto-serif-devanagari", preload: false });
const tiro = Tiro_Devanagari_Hindi({ subsets: ["devanagari"], weight: "400", style: ["normal", "italic"], variable: "--wf-tiro-devanagari", preload: false });
const hind = Hind({ subsets: ["devanagari"], weight: ["400", "600"], variable: "--wf-hind", preload: false });
const yatra = Yatra_One({ subsets: ["devanagari"], weight: "400", variable: "--wf-yatra", preload: false });

const gloock = Gloock({ subsets: ["latin"], weight: "400", variable: "--wf-gloock", preload: false });
// Rasa (Rosetta): one family designed for both Gujarati and Latin.
const rasa = Rasa({ subsets: ["latin", "gujarati"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--wf-rasa", preload: false });

const prata = Prata({ subsets: ["latin"], weight: "400", variable: "--wf-prata", preload: false });

const gilda = Gilda_Display({ subsets: ["latin"], weight: "400", variable: "--wf-gilda", preload: false });
const libreCaslon = Libre_Caslon_Display({ subsets: ["latin"], weight: "400", variable: "--wf-libre-caslon-display", preload: false });
const rufina = Rufina({ subsets: ["latin"], weight: ["400", "700"], variable: "--wf-rufina", preload: false });

const cormorantInfant = Cormorant_Infant({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--wf-cormorant-infant", preload: false });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--wf-dm-sans", preload: false });

const instrumentSerif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--wf-instrument-serif", preload: false });

const newsreader = Newsreader({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--wf-newsreader", preload: false });

const castoro = Castoro({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--wf-castoro", preload: false });

const notoDisplay = Noto_Serif_Display({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--wf-noto-serif-display", preload: false });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--wf-inter", preload: false });

const youngSerif = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--wf-young-serif", preload: false });
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--wf-figtree", preload: false });

const anticDidone = Antic_Didone({ subsets: ["latin"], weight: "400", variable: "--wf-antic-didone", preload: false });
const hanken = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--wf-hanken-grotesk", preload: false });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--wf-ibm-plex-mono", preload: false });

const all = [anticDidone, hanken, plexMono, youngSerif, figtree, notoDisplay, inter, castoro, newsreader, instrumentSerif, cormorantInfant, dmSans, gilda, libreCaslon, rufina, prata, gloock, rasa, cormorant, cinzel, marcellus, italiana, playfair, bodoni, fraunces, rozha, greatVibes, pinyon, instrument, jost, manrope, lora, notoGu, muktaVaani, hindVadodara, notoHi, tiro, hind, yatra];

/** Put on <html> of any layout that renders wedding sites. */
export const templateFontVariables = all.map((f) => f.variable).join(" ");
