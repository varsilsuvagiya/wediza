import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "aaras" as VariantKey, enabled });

/**
 * Aaras (આરસ, marble): the invitation as the carved white marble of a derasar, with lattice, saffron and gold. The opening is a pair of
 * marble doors with a lamp in front; a tap lights it, the doors swing inward and petals fall. No Tirthankara image is used anywhere.
 * Design: docs/research/aaras-design-spec.md.
 */
export const aarasTheme: TemplateConfig = {
  palette: {
    bg: "#f6f1e8",
    surface: "#fffaf0",
    text: "#3b322a",
    muted: "#665749",
    accent: "#6e1f2a",
    accent2: "#8f4710",
    line: "#a8843f",
  },
  typography: {
    display: "marcellus",
    body: "lora",
    script: "cormorant",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "templedoors" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("couple"),
    s("timeline"),
    s("countdown"),
    s("rituals"),
    s("venue"),
    s("travel"),
    s("story"),
    s("gallery"),
    s("dresscode"),
    s("family"),
    s("rsvp"),
    s("contact"),
    s("footer"),
    s("welcome", false),
  ],
};

export const aarasMeta = { name: "Aaras", style: "Carved marble, saffron and gold" };
