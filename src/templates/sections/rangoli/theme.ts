import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "rangoli" as VariantKey, enabled });

/**
 * Rangoli (રંગોળી): bright powder colours on a warm stone floor. A rangoli is poured ring by ring round the names; the celebrations are round
 * medallions along a dotted path. Design: docs/research/rangoli-design-spec.md.
 */
export const rangoliTheme: TemplateConfig = {
  palette: {
    bg: "#ead7b4",
    surface: "#fff8ea",
    text: "#3b1f24",
    muted: "#694844",
    accent: "#a3124e",
    accent2: "#0a5c58",
    line: "#c8862a",
  },
  typography: {
    display: "prata",
    body: "figtree",
    script: "prata",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "round",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "powderdraw" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("welcome"),
    s("invitation"),
    s("countdown"),
    s("couple"),
    s("timeline"),
    s("venue"),
    s("rituals"),
    s("dresscode"),
    s("story"),
    s("family"),
    s("gallery"),
    s("travel"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const rangoliMeta = { name: "Rangoli", style: "Coloured powder drawn ring by ring" };
