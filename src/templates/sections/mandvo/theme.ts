import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "mandvo" as VariantKey, enabled });

/**
 * Mandvo (માંડવો, the wedding pavilion): a Gujarati mandvo in the morning. Leaf green, turmeric and cream; banana posts, mango-leaf strings
 * and stacked clay pots. The opening raises the mandvo post by post. Design: docs/research/mandvo-design-spec.md.
 */
export const mandvoTheme: TemplateConfig = {
  palette: {
    bg: "#fdf7e4",
    surface: "#fffdf4",
    text: "#17361f",
    muted: "#4d6449",
    accent: "#1f5c33",
    accent2: "#8f4706",
    line: "#c9a13a",
  },
  typography: {
    display: "castoro",
    body: "lora",
    script: "castoro",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "leafmandvo" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("welcome"),
    s("invitation"),
    s("rituals"),
    s("timeline"),
    s("venue"),
    s("couple"),
    s("countdown"),
    s("story"),
    s("gallery"),
    s("family"),
    s("travel"),
    s("dresscode"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const mandvoMeta = { name: "Mandvo", style: "Leaf mandvo, banana posts and turmeric" };
