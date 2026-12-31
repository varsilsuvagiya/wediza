import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "agni" as VariantKey, enabled });

/**
 * Agni (અગ્નિ, the sacred fire of the pheras): sindoor red, smoke brown, flame gold and ivory. The opening lights a brass havan kund and seven
 * sparks rise; the seven vows form one line of fire down the page. Design: docs/research/agni-design-spec.md.
 */
export const agniTheme: TemplateConfig = {
  palette: {
    bg: "#fbf3e2",
    surface: "#fffaee",
    text: "#2e130d",
    muted: "#6f4a3c",
    accent: "#9e1b14",
    accent2: "#7d4d05",
    line: "#c4943a",
  },
  typography: {
    display: "rozha",
    body: "figtree",
    script: "rozha",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "normal",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "sacredfire" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("welcome"),
    s("invitation"),
    s("couple"),
    s("rituals"),
    s("timeline"),
    s("countdown"),
    s("family"),
    s("venue"),
    s("travel"),
    s("dresscode"),
    s("story"),
    s("gallery"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const agniMeta = { name: "Agni", style: "The sacred fire and the seven vows" };
