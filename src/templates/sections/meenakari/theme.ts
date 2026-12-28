import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "meenakari" as VariantKey, enabled });

/**
 * Meenakari: the invitation as a piece of bridal jewellery in enamel, champagne gold and pearls. The opening is a veil of pearl strings in an
 * enamel doorway; a tap lights the lamp between two peacocks, the strings part and the names stand in an ivory chamber. The doorway of the
 * opening is the first screen of the page. After it every section wears one piece: a necklace, pendant frames, an armlet, countdown drops,
 * enamel tiles. The palette below colours the ivory sections, names, buttons and lines; the enamel art keeps its own colours.
 * Design and measurements: docs/research/meenakari-design-spec.md.
 */
export const meenakariTheme: TemplateConfig = {
  palette: {
    bg: "#fbf3e2",
    surface: "#fffaf0",
    text: "#3b2a1d",
    muted: "#6b5745",
    accent: "#6b1428",
    accent2: "#8a5c16",
    line: "#cfa866",
  },
  typography: {
    display: "gilda",
    body: "lora",
    script: "pinyon",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "pearlveil" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("couple"),
    s("countdown"),
    s("timeline"),
    s("rituals"),
    s("story"),
    s("gallery"),
    s("venue"),
    s("travel"),
    s("dresscode"),
    s("family"),
    s("rsvp"),
    s("contact"),
    s("footer"),
    s("welcome", false),
  ],
};

export const meenakariMeta = { name: "Meenakari", style: "Enamel, gold and pearls" };
