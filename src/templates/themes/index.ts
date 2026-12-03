import { midnightMeta, midnightTheme } from "../sections/midnight/theme";
import { ivoryMeta, ivoryTheme } from "../sections/ivory/theme";
import { velvetMeta, velvetTheme } from "../sections/velvet/theme";
import { roseMeta, roseTheme } from "../sections/rose/theme";
import { orchidMeta, orchidTheme } from "../sections/orchid/theme";
import { peonyMeta, peonyTheme } from "../sections/peony/theme";
import { glasshouseMeta, glasshouseTheme } from "../sections/glasshouse/theme";
import { lavenderMeta, lavenderTheme } from "../sections/lavender/theme";
import { minimalMeta, minimalTheme } from "../sections/minimal/theme";
import { terraMeta, terraTheme } from "../sections/terra/theme";
import { monoMeta, monoTheme } from "../sections/mono/theme";
import { sageMeta, sageTheme } from "../sections/sage/theme";
import { andaazMeta, andaazTheme } from "../sections/andaaz/theme";
import { bellissimoMeta, bellissimoTheme } from "../sections/bellissimo/theme";
import { cathedralMeta, cathedralTheme } from "../sections/cathedral/theme";
import { dakshinMeta, dakshinTheme } from "../sections/dakshin/theme";
import { vrindavanMeta, vrindavanTheme } from "../sections/vrindavan/theme";
import { kesarMeta, kesarTheme } from "../sections/kesar/theme";
import { palaceMeta, palaceTheme } from "../sections/palace/theme";
import { garbaMeta, garbaTheme } from "../sections/garba/theme";
import { timesMeta, timesTheme } from "../sections/times/theme";
import { haveliMeta, haveliTheme } from "../sections/haveli/theme";
import { jannatbagMeta, jannatbagTheme } from "../sections/jannatbagh/theme";
import { ayodhyaMeta, ayodhyaTheme } from "../sections/ayodhya/theme";
import { velvetboxMeta, velvetboxTheme } from "../sections/velvetbox/theme";
import { sheeshmahalMeta, sheeshmahalTheme } from "../sections/sheeshmahal/theme";
import { safedrannMeta, safedrannTheme } from "../sections/safedrann/theme";
import { filmyMeta, filmyTheme } from "../sections/filmy/theme";
import type { SectionConfig, SectionKey, TemplateConfig, ThemeKey, VariantKey } from "../engine/types";

const s = (key: SectionKey, variant: VariantKey, enabled = true): SectionConfig => ({ key, variant, enabled });

/**
 * Built-in template configs (version 1 of each template).
 * The database can hold newer versions edited in the admin; these are the defaults.
 */
export const builtInThemes: Record<ThemeKey, TemplateConfig> = {
  filmy: filmyTheme,
  safedrann: safedrannTheme,
  sheeshmahal: sheeshmahalTheme,
  velvetbox: velvetboxTheme,
  ayodhya: ayodhyaTheme,
  jannatbagh: jannatbagTheme,
  haveli: haveliTheme,
  times: timesTheme,
  garba: garbaTheme,
  palace: palaceTheme,
  vrindavan: vrindavanTheme,
  kesar: kesarTheme,
  dakshin: dakshinTheme,
  cathedral: cathedralTheme,
  bellissimo: bellissimoTheme,
  andaaz: andaazTheme,
  // Royal Indian: palace arch, maroon and antique gold, ceremonial pacing.
  rajwada: {
    palette: { bg: "#4a0f16", surface: "#5c151d", text: "#f3e3c3", muted: "#cdb48a", accent: "#d4a955", accent2: "#8c2a2f", line: "#a8823f" },
    typography: { display: "cinzel", body: "lora", script: "pinyon", gu: "noto-serif-gujarati", hi: "tiro-devanagari", scale: 1.05, labelCase: "upper" },
    radius: "none",
    background: { pattern: "jaali", frame: "arch" },
    motion: { preset: "royal", intro: "doors" },
    sections: [
      s("hero", "rajwada"), s("invitation", "kesariya"), s("couple", "rajwada"), s("countdown", "rajwada"),
      s("timeline", "rajwada"), s("venue", "rajwada"), s("family", "rajwada"), s("gallery", "rajwada"),
      s("story", "rajwada", false), s("welcome", "rajwada", false), s("rsvp", "rajwada"), s("contact", "rajwada"), s("footer", "rajwada"),
      s("rituals", "rajwada", false), s("dresscode", "rajwada", false), s("travel", "rajwada", false),
    ],
  },

  // Traditional Gujarati: saffron and green, bandhani, Ganesh invocation first.
  kesariya: {
    palette: { bg: "#fbf3e2", surface: "#fffaf0", text: "#4a1f0e", muted: "#8a5a3c", accent: "#d9661f", accent2: "#1f6b45", line: "#e2b874" },
    typography: { display: "rozha", body: "manrope", script: "great-vibes", gu: "noto-serif-gujarati", hi: "noto-serif-devanagari", scale: 1, labelCase: "normal" },
    radius: "soft",
    background: { pattern: "bandhani", frame: "double" },
    motion: { preset: "gentle", intro: "envelope" },
    sections: [
      s("hero", "kesariya"), s("invitation", "kesariya"), s("family", "kesariya"), s("timeline", "kesariya"),
      s("countdown", "kesariya"), s("venue", "kesariya"), s("couple", "kesariya", false), s("gallery", "kesariya"),
      s("welcome", "kesariya", false), s("story", "kesariya", false), s("rsvp", "kesariya"), s("contact", "kesariya"), s("footer", "kesariya"),
      s("rituals", "kesariya", false), s("dresscode", "kesariya", false), s("travel", "kesariya", false),
    ],
  },

  // Elegant floral: watercolour blush and sage, script names.
  gulbahar: {
    palette: { bg: "#fbf4f1", surface: "#ffffff", text: "#4a3b3a", muted: "#75615d", accent: "#c98a84", accent2: "#7f9a78", line: "#ead6d1" },
    typography: { display: "cormorant", body: "jost", script: "great-vibes", gu: "noto-serif-gujarati", hi: "noto-serif-devanagari", scale: 1.05, labelCase: "upper" },
    radius: "round",
    background: { pattern: "petals", frame: "none" },
    motion: { preset: "petals", intro: "envelope" },
    sections: [
      s("hero", "gulbahar"), s("welcome", "gulbahar"), s("couple", "gulbahar"), s("story", "gulbahar"),
      s("countdown", "gulbahar"), s("timeline", "gulbahar"), s("venue", "gulbahar"), s("gallery", "gulbahar"),
      s("family", "gulbahar", false), s("invitation", "gulbahar", false), s("rsvp", "gulbahar"), s("contact", "gulbahar"), s("footer", "gulbahar"),
      s("rituals", "gulbahar", false), s("dresscode", "gulbahar", false), s("travel", "gulbahar", false),
    ],
  },

  // Modern minimal: ivory, ink, one accent, editorial grid.
  shwet: {
    palette: { bg: "#f7f5f0", surface: "#ffffff", text: "#141414", muted: "#6b6b6b", accent: "#b4532a", accent2: "#141414", line: "#dcd8cf" },
    typography: { display: "bodoni", body: "manrope", script: "italiana", gu: "hind-vadodara", hi: "hind", scale: 1.1, labelCase: "normal" },
    radius: "none",
    background: { pattern: "none", frame: "none" },
    motion: { preset: "gentle", intro: "none" },
    sections: [
      s("hero", "shwet"), s("welcome", "shwet"), s("countdown", "shwet"), s("timeline", "shwet"),
      s("couple", "shwet"), s("story", "shwet"), s("venue", "shwet"), s("gallery", "shwet"),
      s("family", "shwet", false), s("invitation", "shwet", false), s("rsvp", "shwet"), s("contact", "shwet"), s("footer", "shwet"),
      s("rituals", "shwet", false), s("dresscode", "shwet", false), s("travel", "shwet", false),
    ],
  },

  // Storybook palace: one full-screen page per part, turned like a book; wax-seal opening.
  // Ivory and maroon with antique gold; original vector lake-palace scene, garlands and lanterns.
  mahal: {
    palette: { bg: "#fbf3e6", surface: "#fffaf1", text: "#5b1a2e", muted: "#7c5a4c", accent: "#b08433", accent2: "#d98f8a", line: "#e3c58b" },
    typography: { display: "cinzel", body: "cormorant", script: "pinyon", gu: "noto-serif-gujarati", hi: "tiro-devanagari", scale: 1, labelCase: "upper" },
    radius: "soft",
    background: { pattern: "none", frame: "none" },
    motion: { preset: "petals", intro: "seal" },
    layout: "storybook",
    sections: [
      s("hero", "rajwada"), s("invitation", "kesariya"), s("couple", "rajwada", false), s("timeline", "kesariya"),
      s("venue", "kesariya", false), s("gallery", "gulbahar"), s("family", "kesariya"), s("rsvp", "kesariya"),
      s("contact", "kesariya"), s("countdown", "kesariya", false), s("story", "gulbahar", false), s("welcome", "gulbahar", false), s("footer", "rajwada"),
      s("rituals", "rajwada", false), s("dresscode", "rajwada", false), s("travel", "rajwada", false),
    ],
  },

  // Marigold toran: paper ground, marigold and mango-leaf garlands, monogram wreath, two-step
  // invite-and-seal opening, scratch-to-reveal date, story thread, rich event cards, dark closing.
  toran: {
    palette: { bg: "#f6eee4", surface: "#fbf6ef", text: "#6a1d2c", muted: "#7d5a50", accent: "#a8802f", accent2: "#2e6b3b", line: "#e2cdb0" },
    typography: { display: "playfair", body: "cormorant", script: "great-vibes", gu: "noto-serif-gujarati", hi: "tiro-devanagari", scale: 1, labelCase: "upper" },
    radius: "soft",
    background: { pattern: "grain", frame: "none" },
    motion: { preset: "gentle", intro: "invite" },
    layout: "scroll",
    nav: true,
    sections: [
      s("hero", "toran"), s("invitation", "toran"), s("countdown", "toran"), s("story", "toran"), s("timeline", "toran"),
      s("dresscode", "toran"), s("rituals", "toran"), s("travel", "toran"), s("gallery", "toran"), s("rsvp", "toran"),
      s("contact", "toran"), s("footer", "toran"),
      s("welcome", "toran", false), s("couple", "toran", false), s("venue", "toran", false), s("family", "toran", false),
    ],
  },

  // Woven heritage: Patan Patola double-ikat. Natural-dye palette (madder, indigo, turmeric, parrot
  // green), original pixel-grid motifs, loom opening, thread-wipe entrances, diamond lattice gallery.
  patola: {
    palette: { bg: "#F7EFE2", surface: "#FFF9F0", text: "#1E2A4F", muted: "#585F7E", accent: "#A11D33", accent2: "#2E7A4E", line: "#D6A23A" },
    typography: { display: "gloock", body: "rasa", script: "rasa", gu: "rasa", hi: "tiro-devanagari", scale: 1, labelCase: "upper" },
    radius: "soft",
    background: { pattern: "none", frame: "none" },
    motion: { preset: "weave", intro: "loom" },
    layout: "scroll",
    nav: false,
    sections: [
      s("hero", "patola"), s("invitation", "patola"), s("couple", "patola"), s("countdown", "patola"), s("timeline", "patola"),
      s("venue", "patola"), s("gallery", "patola"), s("rsvp", "patola"), s("contact", "patola"), s("footer", "patola"),
      s("welcome", "patola", false), s("story", "patola", false), s("family", "patola", false),
      s("rituals", "patola", false), s("dresscode", "patola", false), s("travel", "patola", false),
    ],
  },

  // Emerald Mahal (royal-002): Mughal palace, pietra-dura inlay on ivory marble, emerald and
  // champagne gold used sparingly. Arched lattice doors opening, charbagh events and venue.
  emerald: {
    palette: { bg: "#F8F3E8", surface: "#FFFCF5", text: "#252820", muted: "#5B5E52", accent: "#064E3B", accent2: "#D6B46A", line: "#B89A58" },
    typography: { display: "prata", body: "jost", script: "prata", gu: "hind-vadodara", hi: "hind", scale: 1, labelCase: "upper" },
    radius: "none",
    background: { pattern: "none", frame: "none" },
    motion: { preset: "gentle", intro: "arch" },
    layout: "scroll",
    nav: false,
    sections: [
      s("hero", "emerald"), s("invitation", "emerald"), s("couple", "emerald"), s("story", "emerald"), s("timeline", "emerald"),
      s("venue", "emerald"), s("gallery", "emerald"), s("rsvp", "emerald"), s("contact", "emerald"), s("footer", "emerald"),
      s("countdown", "emerald", false), s("welcome", "emerald", false), s("family", "emerald", false),
      s("rituals", "emerald", false), s("dresscode", "emerald", false), s("travel", "emerald", false),
    ],
  },

  // Royal & Luxury collection: configs live in their template folders.
  midnight: midnightTheme,
  ivory: ivoryTheme,
  velvet: velvetTheme,
  // Floral & Romantic collection.
  rose: roseTheme,
  orchid: orchidTheme,
  peony: peonyTheme,
  glasshouse: glasshouseTheme,
  lavender: lavenderTheme,
  minimal: minimalTheme,
  terra: terraTheme,
  mono: monoTheme,
  sage: sageTheme,

  // Luxury cinematic: midnight and champagne, full-bleed imagery, title cards.
  noor: {
    palette: { bg: "#0d0f14", surface: "#161a22", text: "#ece0c8", muted: "#9f927a", accent: "#c9ab76", accent2: "#5f6b84", line: "#2c313d" },
    typography: { display: "italiana", body: "manrope", script: "pinyon", gu: "mukta-vaani", hi: "hind", scale: 1.15, labelCase: "upper" },
    radius: "none",
    background: { pattern: "grain", frame: "none" },
    motion: { preset: "cinematic", intro: "title" },
    sections: [
      s("hero", "noor"), s("story", "noor"), s("couple", "noor"), s("countdown", "noor"),
      s("timeline", "noor"), s("gallery", "noor"), s("venue", "noor"), s("welcome", "noor", false),
      s("family", "noor", false), s("invitation", "noor", false), s("rsvp", "noor"), s("contact", "noor"), s("footer", "noor"),
      s("rituals", "noor", false), s("dresscode", "noor", false), s("travel", "noor", false),
    ],
  },
};

export const themeMeta: Record<ThemeKey, { name: string; style: string }> = {
  filmy: filmyMeta,
  safedrann: safedrannMeta,
  sheeshmahal: sheeshmahalMeta,
  velvetbox: velvetboxMeta,
  ayodhya: ayodhyaMeta,
  jannatbagh: jannatbagMeta,
  haveli: haveliMeta,
  times: timesMeta,
  garba: garbaMeta,
  palace: palaceMeta,
  vrindavan: vrindavanMeta,
  kesar: kesarMeta,
  dakshin: dakshinMeta,
  cathedral: cathedralMeta,
  bellissimo: bellissimoMeta,
  andaaz: andaazMeta,
  mahal: { name: "Mahal", style: "Storybook Palace" },
  toran: { name: "Toran", style: "Marigold Heritage" },
  patola: { name: "Patola", style: "Woven Heritage" },
  emerald: { name: "Emerald Mahal", style: "Royal & Luxury" },
  midnight: midnightMeta,
  ivory: ivoryMeta,
  velvet: velvetMeta,
  rose: roseMeta,
  orchid: orchidMeta,
  peony: peonyMeta,
  glasshouse: glasshouseMeta,
  lavender: lavenderMeta,
  minimal: minimalMeta,
  terra: terraMeta,
  mono: monoMeta,
  sage: sageMeta,
  rajwada: { name: "Rajwada", style: "Royal Indian" },
  kesariya: { name: "Kesariya", style: "Traditional Gujarati" },
  gulbahar: { name: "Gulbahar", style: "Elegant Floral" },
  shwet: { name: "Shwet", style: "Modern Minimal" },
  noor: { name: "Noor", style: "Luxury Cinematic" },
};
