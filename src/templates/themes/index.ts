import { midnightMeta, midnightTheme } from "../sections/midnight/theme";
import { ivoryMeta, ivoryTheme } from "../sections/ivory/theme";
import { velvetMeta, velvetTheme } from "../sections/velvet/theme";
import { roseMeta, roseTheme } from "../sections/rose/theme";
import { orchidMeta, orchidTheme } from "../sections/orchid/theme";
import { peonyMeta, peonyTheme } from "../sections/peony/theme";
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
import { meenakariMeta, meenakariTheme } from "../sections/meenakari/theme";
import { aarasMeta, aarasTheme } from "../sections/aaras/theme";
import { gharcholuMeta, gharcholuTheme } from "../sections/gharcholu/theme";
import { saptapadiMeta, saptapadiTheme } from "../sections/saptapadi/theme";
import { mandvoMeta, mandvoTheme } from "../sections/mandvo/theme";
import { kankavatiMeta, kankavatiTheme } from "../sections/kankavati/theme";
import { varghodoMeta, varghodoTheme } from "../sections/varghodo/theme";
import { mameruMeta, mameruTheme } from "../sections/mameru/theme";
import { mehndiMeta, mehndiTheme } from "../sections/mehndi/theme";
import { rangoliMeta, rangoliTheme } from "../sections/rangoli/theme";
import { patangMeta, patangTheme } from "../sections/patang/theme";
import { gajaMeta, gajaTheme } from "../sections/gaja/theme";
import { mograMeta, mograTheme } from "../sections/mogra/theme";
import { agniMeta, agniTheme } from "../sections/agni/theme";
import { pithiMeta, pithiTheme } from "../sections/pithi/theme";
import { morMeta, morTheme } from "../sections/mor/theme";
import { divaMeta, divaTheme } from "../sections/diva/theme";
import { kamalMeta, kamalTheme } from "../sections/kamal/theme";
import { abhlaMeta, abhlaTheme } from "../sections/abhla/theme";
import { babycardMeta, babycardThemes } from "../sections/babycard/themes";
import { birthcardMeta, birthcardThemes } from "../sections/birthcard/themes";
import { bizcardMeta, bizcardThemes } from "../sections/bizcard/themes";
import { ecardMeta, ecardThemes } from "../sections/ecard/themes";
import { retiredThemes } from "./retired";
import type { KnownThemeKey, ThemeKey, SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../engine/types";

const s = (key: SectionKey, variant: VariantKey, enabled = true): SectionConfig => ({ key, variant, enabled });

/**
 * Built-in template configs (version 1 of each template).
 * The database can hold newer versions edited in the admin; these are the defaults.
 */
export const builtInThemes: Record<KnownThemeKey, TemplateConfig> = {
  ...retiredThemes,
  ...ecardThemes,
  ...babycardThemes,
  ...bizcardThemes,
  ...birthcardThemes,
  filmy: filmyTheme,
  meenakari: meenakariTheme,
  aaras: aarasTheme,
  gharcholu: gharcholuTheme,
  saptapadi: saptapadiTheme,
  mandvo: mandvoTheme,
  kankavati: kankavatiTheme,
  varghodo: varghodoTheme,
  mameru: mameruTheme,
  mehndi: mehndiTheme,
  rangoli: rangoliTheme,
  patang: patangTheme,
  gaja: gajaTheme,
  mogra: mograTheme,
  agni: agniTheme,
  pithi: pithiTheme,
  mor: morTheme,
  diva: divaTheme,
  kamal: kamalTheme,
  abhla: abhlaTheme,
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

};

export const themeMeta: Record<ThemeKey, { name: string; style: string }> = {
  ...ecardMeta,
  ...babycardMeta,
  ...bizcardMeta,
  ...birthcardMeta,
  filmy: filmyMeta,
  meenakari: meenakariMeta,
  aaras: aarasMeta,
  gharcholu: gharcholuMeta,
  saptapadi: saptapadiMeta,
  mandvo: mandvoMeta,
  kankavati: kankavatiMeta,
  varghodo: varghodoMeta,
  mameru: mameruMeta,
  mehndi: mehndiMeta,
  rangoli: rangoliMeta,
  patang: patangMeta,
  gaja: gajaMeta,
  mogra: mograMeta,
  agni: agniMeta,
  pithi: pithiMeta,
  mor: morMeta,
  diva: divaMeta,
  kamal: kamalMeta,
  abhla: abhlaMeta,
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
  toran: { name: "Toran", style: "Marigold Heritage" },
  patola: { name: "Patola", style: "Woven Heritage" },
  emerald: { name: "Emerald Mahal", style: "Royal & Luxury" },
  midnight: midnightMeta,
  ivory: ivoryMeta,
  velvet: velvetMeta,
  rose: roseMeta,
  orchid: orchidMeta,
  peony: peonyMeta,
  rajwada: { name: "Rajwada", style: "Royal Indian" },
};
