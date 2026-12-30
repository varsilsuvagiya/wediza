import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "mor" as VariantKey, enabled });

/**
 * Mor (મોર, peacock): deep peacock blue, teal, emerald and gold on ivory. A folded fan of feathers spreads into the tail with the names at
 * its heart, and the ceremonies follow a golden quill. Design: docs/research/mor-design-spec.md.
 */
export const morTheme: TemplateConfig = {
  palette: {
    bg: "#fbf5e6",
    surface: "#fffcf2",
    text: "#0d2b33",
    muted: "#3f5c66",
    accent: "#0b4f6c",
    accent2: "#0f6b52",
    line: "#b8903a",
  },
  typography: {
    display: "cormorant-infant",
    body: "figtree",
    script: "pinyon",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "featherfan" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("welcome"),
    s("invitation"),
    s("rituals"),
    s("timeline"),
    s("couple"),
    s("countdown"),
    s("story"),
    s("gallery"),
    s("venue"),
    s("dresscode"),
    s("family"),
    s("travel"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const morMeta = { name: "Mor", style: "A peacock that spreads its tail" };
