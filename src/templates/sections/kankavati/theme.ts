import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "kankavati" as VariantKey, enabled });

/**
 * Kankavati (કંકાવટી, the kumkum pot): the first invitation of a Gujarati wedding. Cream paper, vermilion and brass; the letter lies on a red
 * cloth with the puja thali. The opening unties the thread and unfolds the letter. Design: docs/research/kankavati-design-spec.md.
 */
export const kankavatiTheme: TemplateConfig = {
  palette: {
    bg: "#f8efd9",
    surface: "#fffaea",
    text: "#3a140f",
    muted: "#6f463b",
    accent: "#a02018",
    accent2: "#85500a",
    line: "#bd9034",
  },
  typography: {
    display: "cormorant",
    body: "lora",
    script: "great-vibes",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "threadopen" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("welcome"),
    s("timeline"),
    s("rituals"),
    s("couple"),
    s("countdown"),
    s("story"),
    s("venue"),
    s("gallery"),
    s("family"),
    s("travel"),
    s("dresscode"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const kankavatiMeta = { name: "Kankavati", style: "Cream letter, kumkum and a brass thali" };
