import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "mameru" as VariantKey, enabled });

/**
 * Mameru (મામેરું, the gifts of the mother's brother): ivory silk, parrot green, rani pink and gold. A carved trunk unlatches and the saris,
 * sweets and bangles come into view. Design: docs/research/mameru-design-spec.md.
 */
export const mameruTheme: TemplateConfig = {
  palette: {
    bg: "#fbf1dc",
    surface: "#fffaec",
    text: "#2f1a20",
    muted: "#6b4a52",
    accent: "#a81a5b",
    accent2: "#0f6b47",
    line: "#bf953d",
  },
  typography: {
    display: "rufina",
    body: "lora",
    script: "rufina",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "trunkopen" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("welcome"),
    s("rituals"),
    s("couple"),
    s("timeline"),
    s("countdown"),
    s("story"),
    s("venue"),
    s("gallery"),
    s("family"),
    s("dresscode"),
    s("travel"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const mameruMeta = { name: "Mameru", style: "Gift trunk, silk and bangles" };
