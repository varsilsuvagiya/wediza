import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "saptapadi" as VariantKey, enabled });

/**
 * Saptapadi (સપ્તપદી, the seven steps): a night mandap lit by the sacred fire. Deep plum, brass and ivory; the seven vows form a path down the
 * page. The opening lights the fire and seven heaps of rice one by one. Design: docs/research/saptapadi-design-spec.md.
 */
export const saptapadiTheme: TemplateConfig = {
  palette: {
    bg: "#f9f0dd",
    surface: "#fffaf0",
    text: "#2b0c24",
    muted: "#6d5163",
    accent: "#7c1730",
    accent2: "#8a5208",
    line: "#c99a43",
  },
  typography: {
    display: "cormorant",
    body: "lora",
    script: "cormorant",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "sevensteps" },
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
    s("gallery"),
    s("story"),
    s("family"),
    s("venue"),
    s("travel"),
    s("dresscode"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const saptapadiMeta = { name: "Saptapadi", style: "Night mandap, brass and the sacred fire" };
