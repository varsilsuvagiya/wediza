import { z } from "zod";
import { babycardKeys } from "../sections/babycard/keys";
import { birthcardKeys } from "../sections/birthcard/keys";
import { bizcardKeys } from "../sections/bizcard/keys";
import { ecardKeys } from "../sections/ecard/keys";
import type { KankotriContent } from "../kankotri/traditional/content";

/**
 * Template engine types.
 *
 * TemplateConfig (per template version) + Overrides (per project revision) → ResolvedConfig.
 * ResolvedConfig + WeddingData + locale → rendered wedding site.
 */

/** Section design variants (each introduced by one of the original scroll designs). */
/** The five original section designs; every section component implements these. */
export const baseVariantKeys = ["rajwada", "kesariya", "gulbahar", "shwet", "noor"] as const;
export type BaseVariant = (typeof baseVariantKeys)[number];
/** All variants. Newer ones (e.g. "toran") implement some sections and fall back to a base variant for the rest. */
export const variantKeys = [...baseVariantKeys, "toran", "patola", "emerald", "midnight", "ivory", "velvet", "rose", "orchid", "peony", "glasshouse", "lavender", "minimal", "terra", "mono", "sage", "andaaz", "bellissimo", "cathedral", "dakshin", "vrindavan", "kesar", "palace", "garba", "times", "haveli", "jannatbagh", "ayodhya", "velvetbox", "sheeshmahal", "safedrann", "filmy", "meenakari", "aaras", "gharcholu", "saptapadi", "mandvo", "kankavati", "varghodo", "mameru", "mehndi", "rangoli", "patang", "gaja", "mogra", "agni", "pithi", "mor", "diva", "kamal", "abhla", /* every engagement eCard */ "ecard", /* every baby shower eCard */ "babycard", /* every grand opening eCard */ "bizcard", /* every birth announcement eCard */ "birthcard"] as const;
export type VariantKey = (typeof variantKeys)[number];

/** Templates. Newer templates may reuse existing section variants or use a different layout. */
export const themeKeys = ["rajwada", "toran", "patola", "emerald", "midnight", "ivory", "velvet", "rose", "orchid", "peony", "andaaz", "bellissimo", "cathedral", "dakshin", "vrindavan", "kesar", "palace", "garba", "times", "haveli", "jannatbagh", "ayodhya", "velvetbox", "sheeshmahal", "safedrann", "filmy", "meenakari", "aaras", "gharcholu", "saptapadi", "mandvo", "kankavati", "varghodo", "mameru", "mehndi", "rangoli", "patang", "gaja", "mogra", "agni", "pithi", "mor", "diva", "kamal", "abhla", ...ecardKeys, ...babycardKeys, ...bizcardKeys, ...birthcardKeys] as const;
export type ThemeKey = (typeof themeKeys)[number];
/** Templates no longer offered for new projects (see themes/retired.ts). Existing projects that use one still render. */
export const retiredThemeKeys = ["kesariya", "gulbahar", "shwet", "noor", "mahal", "terra", "sage", "mono", "minimal", "glasshouse", "lavender"] as const;
export type RetiredThemeKey = (typeof retiredThemeKeys)[number];
/** Every key a saved project may reference. */
export const knownThemeKeys = [...themeKeys, ...retiredThemeKeys] as const;
export type KnownThemeKey = (typeof knownThemeKeys)[number];

/** Looks of a template that has several (Royal Palace: four colour/photo/type treatments of the same layout). */
export const looks = ["royal", "minimal", "romantic", "destination"] as const;
export type Look = (typeof looks)[number];

export const sectionKeys = [
  "hero", "welcome", "couple", "story", "countdown", "timeline", "venue",
  "gallery", "family", "invitation", "rsvp", "contact", "footer",
  "rituals", "dresscode", "travel",
] as const;
export type SectionKey = (typeof sectionKeys)[number];

/** Fonts the engine can use. Each maps to a CSS variable loaded by the site layout. */
export const fontKeys = [
  "cormorant", "cinzel", "marcellus", "italiana", "playfair", "bodoni", "fraunces", "rozha",
  "great-vibes", "pinyon",
  "instrument", "jost", "manrope", "lora",
  "noto-serif-gujarati", "mukta-vaani", "hind-vadodara",
  "noto-serif-devanagari", "tiro-devanagari", "hind", "yatra",
  "gloock", "rasa", "prata", "gilda", "libre-caslon-display", "rufina", "cormorant-infant", "dm-sans", "instrument-serif", "newsreader", "castoro", "noto-serif-display", "inter", "young-serif", "figtree", "antic-didone", "hanken-grotesk", "ibm-plex-mono",
] as const;
export type FontKey = (typeof fontKeys)[number];

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a #RRGGBB colour");

export const paletteSchema = z.object({
  bg: hex,
  surface: hex,
  text: hex,
  muted: hex,
  accent: hex,
  accent2: hex,
  line: hex,
});
export type Palette = z.infer<typeof paletteSchema>;

export const typographySchema = z.object({
  display: z.enum(fontKeys),
  body: z.enum(fontKeys),
  script: z.enum(fontKeys),
  gu: z.enum(fontKeys),
  hi: z.enum(fontKeys),
  /** Heading size multiplier. */
  scale: z.number().min(0.8).max(1.3),
  /** Uppercase small labels (Latin only; never applied to Indic scripts). */
  labelCase: z.enum(["upper", "normal"]),
});
export type Typography = z.infer<typeof typographySchema>;

export const backgroundSchema = z.object({
  pattern: z.enum(["none", "dots", "bandhani", "jaali", "grain", "petals"]),
  /** Frame drawn around the page content. */
  frame: z.enum(["none", "arch", "border", "double"]),
});
export type Background = z.infer<typeof backgroundSchema>;

export const motionSchema = z.object({
  preset: z.enum(["none", "gentle", "royal", "cinematic", "petals", "weave"]),
  intro: z.enum(["none", "doors", "envelope", "curtain", "title", "seal", "invite", "loom", "arch", "celestial", "card", "velvetbox", "roseenvelope", "orchidenvelope", "bloom", "glassdoors", "nightfall", "typeset", "sunarch", "weddingfilm", "silkribbon", "waxenvelope", "noirenvelope", "maroonenvelope", "pichwaienvelope", "sageenvelope", "palacedoors", "dandiya", "newsflash", "needledrop", "wheelturn", "aartithali", "unboxing", "candlehold", "moonrise", "filmleader", "pearlveil", "templedoors", "silkties", "sevensteps", "leafmandvo", "threadopen", "gateopen", "trunkopen", "hennadraw", "powderdraw", "kitelift", "elephantgarland", "jasmineparting", "sacredfire", "pithishower", "featherfan", "lampslight", "lotusbloom", "mirrorcurtain"]),
});
export type Motion = z.infer<typeof motionSchema>;

export const sectionConfigSchema = z.object({
  key: z.enum(sectionKeys),
  /** Variant name; variants are named after the theme that introduced them. */
  variant: z.enum(variantKeys),
  enabled: z.boolean(),
});
export type SectionConfig = z.infer<typeof sectionConfigSchema>;

export const templateConfigSchema = z.object({
  palette: paletteSchema,
  typography: typographySchema,
  radius: z.enum(["none", "soft", "round"]),
  background: backgroundSchema,
  motion: motionSchema,
  /** "scroll" (one long page, default) or "storybook" (one full-screen page per part, turned like a book). */
  layout: z.enum(["scroll", "storybook"]).optional(),
  /** Sticky header with monogram and a section menu. */
  nav: z.boolean().optional(),
  /** Which look a template with several uses (only Royal Palace has them). */
  look: z.enum(looks).optional(),
  sections: z.array(sectionConfigSchema).min(1),
});
export type TemplateConfig = z.infer<typeof templateConfigSchema>;

/** Per-project customisation layered on a base template. */
export const overridesSchema = z.object({
  paletteFrom: z.enum(knownThemeKeys).optional(),
  typographyFrom: z.enum(knownThemeKeys).optional(),
  backgroundFrom: z.enum(knownThemeKeys).optional(),
  motionFrom: z.enum(knownThemeKeys).optional(),
  palette: paletteSchema.partial().optional(),
  typography: typographySchema.partial().optional(),
  radius: z.enum(["none", "soft", "round"]).optional(),
  background: backgroundSchema.partial().optional(),
  motion: motionSchema.partial().optional(),
  layout: z.enum(["scroll", "storybook"]).optional(),
  nav: z.boolean().optional(),
  /** Which look a template with several uses (only Royal Palace has them). */
  look: z.enum(looks).optional(),
  /** Full section list (order, variant, enabled). Replaces the base list when present. */
  sections: z.array(sectionConfigSchema).optional(),
});
export type Overrides = z.infer<typeof overridesSchema>;

export type ResolvedConfig = TemplateConfig & { base: KnownThemeKey };

// ───────────────────────────── wedding data ─────────────────────────────

export const siteLocales = ["en", "gu", "hi"] as const;
export type SiteLocale = (typeof siteLocales)[number];
export type L10n = Partial<Record<SiteLocale, string>>;

export type Person = { name: L10n; parents?: L10n; photo?: string | null; bio?: L10n };

export type WeddingEventData = {
  id: string;
  kind: string;
  name: L10n;
  startsAt: string | null; // ISO
  endsAt: string | null;
  venue: string | null;
  address: string | null;
  mapsUrl: string | null;
  dressCode: string | null;
  description: L10n;
  /** Optional richer details (all optional so older snapshots stay valid). */
  image?: string | null;
  tagline?: L10n;
  program?: { time: string; title: L10n }[];
  colors?: { name: string; hex: string }[];
  /** Short name for reply forms and chips ("Garba" for "Garba Night"). Falls back to the name. */
  short?: L10n;
};

export type WeddingData = {
  bride: Person;
  groom: Person;
  date: string | null; // YYYY-MM-DD
  city: L10n;
  heroImage: string | null;
  welcome: L10n;
  story: L10n;
  invitation: L10n;
  /** Shloka or blessing shown in the invitation section (usually Sanskrit, shown as-is). */
  blessing: string | null;
  events: WeddingEventData[];
  venue: { name: string | null; address: string | null; mapsUrl: string | null } | null;
  gallery: { url: string; alt?: string }[];
  families: { title: L10n; members: string[]; /** A family portrait (Haveli Gramophone puts it in a gilt frame). */ photo?: string | null }[];
  contacts: { name: string; phone: string; role?: L10n }[];
  music: { url: string; title?: string } | null;
  rsvp: { enabled: boolean; deadline: string | null };
  /** Optional couple hashtag, e.g. #DhruvKiKavya (shown on storybook pages). */
  hashtag?: string | null;
  storyMilestones?: { label: L10n; title: L10n; text: L10n; photos: string[] }[];
  rituals?: { title: L10n; native: string | null; text: L10n }[];
  travel?: { icon: TravelIcon; /** An emoji that replaces the icon, when a design wants one the icons do not cover. */ emoji?: string; title: L10n; text: L10n }[];
  closing?: L10n;
  /** Names of guests shown dancing in a circle (Garba Nights). Falls back to the family members. */
  circle?: string[];
  /** The bride's name comes first ("Gauri & Abhimanyu"), as families of the bride write it. Default: the groom first. */
  brideFirst?: boolean;
  /** The photo that goes with the story (Haveli Gramophone: the newspaper clipping). Falls back to the first gallery photo. */
  storyPhoto?: string | null;
  /** Newspaper content (The Shaadi Times). Anything left out is written from the couple's details. */
  press?: PressData;
  /** Film content (Filmy Forever). Anything left out is written from the couple's details. */
  film?: FilmData;
  /** "With the blessings of …" line (deity, kuldevi). */
  blessedBy?: L10n;
  /** Grandparents who invite, e.g. "Late Chimanlal & Kokilaben Trivedi". */
  grandparents?: L10n;
  /** How photos are presented (originals are never changed). Absent: templates use their own default. */
  photoTreatment?: { default: PhotoTreatment; byUrl: Record<string, PhotoTreatment> };
  /** Texts of the traditional kankotri (weddings.content.kankotri). Absent: everything is generated from the data above. */
  kankotri?: KankotriContent;
  /** Grand opening cards: details of the business. Its name is the first person (`groom.name`). */
  business?: BusinessData;
  /** Birth announcement cards: facts of the birth. The baby is the first person (`groom`), the birth date is `date`. */
  birth?: BirthData;
};

/** Everything is optional; a card leaves out what is missing. */
export type BirthData = {
  /** Absent: the gender the design was drawn for. */
  gender?: "boy" | "girl" | null;
  /** HH:MM, India time. */
  time?: string | null;
  weight?: L10n;
  length?: L10n;
  /** Which part of the photo to keep when it is cropped. */
  photoPosition?: "top" | "middle" | "bottom";
};

/** Everything is optional; a card leaves out what is missing. */
export type BusinessData = {
  category?: L10n;
  tagline?: L10n;
  owner?: L10n;
  chiefGuest?: L10n;
  /** Ribbon cutting, lamp lighting or puja, in the family's own words. */
  inauguration?: L10n;
  offer?: L10n;
  logo?: string | null;
  website?: string | null;
  socials?: string[];
};

/** Newspaper content of The Shaadi Times (ticker, front-page article, market watch, interview, puzzle, horoscope, published letters). */
export type PressData = {
  /** When the "days to press" countdown ends and what the scratch card says (ISO with offset). Default: the ceremony. */
  moment?: string;
  /** Headlines of the news ticker. */
  ticker?: L10n[];
  lead?: { headline?: L10n; deck?: L10n; byline?: L10n; caption?: L10n; pullQuote?: L10n; paragraphs?: L10n[] };
  market?: { label: L10n; value: string; direction: "up" | "down" }[];
  weather?: { headline?: L10n; text?: L10n };
  interview?: { q: L10n; a: L10n }[];
  /** Funny classified ads placed among the events. */
  funAds?: { title: L10n; text: L10n }[];
  puzzle?: { solved?: L10n; words: { answer: string; clue: L10n; scrambled?: string }[] };
  horoscope?: { sign: L10n; text: L10n }[];
  /** Letters to the editor already "published". */
  letters?: { text: L10n; by: string }[];
};

/** Content of Filmy Forever, the wedding as a Bollywood blockbuster: poster lines, certificate, credits, trailer scenes, box office and reviews. */
export type FilmData = {
  /** The film's title, two lines separated by a newline ("FILMY
FOREVER"). */
  title?: string;
  /** "MALHOTRA & SHARMA FAMILIES PRESENT". */
  presenter?: L10n;
  tagline?: L10n;
  /** "IN MANDAPS 06 · 02 · 2027". */
  release?: L10n;
  /** "“Blockbuster of the year” — Sharma Aunty". */
  review?: L10n;
  billing?: L10n;
  certificate?: { rows?: { label: L10n; value: L10n }[] };
  credits?: { role: L10n; who: L10n; as?: L10n; big?: boolean }[];
  scenes?: { take: string; roll: string; title: L10n; text: L10n }[];
  interval?: { emoji?: string; line?: L10n };
  boxoffice?: { reservedSeats?: string; maxSeats?: number; showName?: L10n; showTime?: L10n; screenName?: L10n };
  reviews?: { stars: string; quote: L10n; by: L10n }[];
  ending?: { line?: L10n };
};

/** Display treatment for photos, applied when rendering (CSS), never to the stored file. */
export const photoTreatments = ["original", "bw", "contrast", "soft"] as const;
export type PhotoTreatment = (typeof photoTreatments)[number];

export const travelIcons = ["plane", "train", "car", "hotel", "weather", "info"] as const;
export type TravelIcon = (typeof travelIcons)[number];
