import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "diva" as VariantKey, enabled });

/**
 * Diva (દીવો, the clay lamp): warm indigo night, lamp gold, saffron and terracotta. The lamps of an arch light one after another round the
 * names, and each celebration has a lamp that catches as the guest reaches it. Design: docs/research/diva-design-spec.md.
 */
export const divaTheme: TemplateConfig = {
  palette: {
    bg: "#1d1542",
    surface: "#2a1f55",
    text: "#fbeed6",
    muted: "#d5c6e4",
    accent: "#ffc85c",
    accent2: "#ffa35c",
    line: "#b9833a",
  },
  typography: {
    display: "gloock",
    body: "lora",
    script: "gloock",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "lampslight" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("welcome"),
    s("invitation"),
    s("countdown"),
    s("timeline"),
    s("couple"),
    s("rituals"),
    s("family"),
    s("story"),
    s("gallery"),
    s("venue"),
    s("travel"),
    s("dresscode"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const divaMeta = { name: "Diva", style: "Lamps that light the night" };
