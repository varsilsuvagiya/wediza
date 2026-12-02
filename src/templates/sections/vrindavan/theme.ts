import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "vrindavan" as VariantKey, enabled });

/** Vrindavan: Pichwai paintings (Krishna, cows, peacocks) on cream paper, maroon ink and marigolds. */
export const vrindavanTheme: TemplateConfig = {
  palette: {
    bg: "#fbf3e4",
    surface: "#fffaf0",
    text: "#4a1212",
    muted: "#7a5a4a",
    accent: "#7a1f1f",
    accent2: "#a67c24",
    line: "#e6cfa5",
  },
  typography: {
    display: "cormorant",
    body: "cormorant",
    script: "great-vibes",
    gu: "noto-serif-gujarati",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "round",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "pichwaienvelope" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("countdown"),
    s("timeline"),
    s("welcome"),
    s("family"),
    s("gallery"),
    s("venue"),
    s("rsvp"),
    s("footer"),
    s("couple", false),
    s("story", false),
    s("contact", false),
    s("rituals", false),
    s("dresscode", false),
    s("travel", false),
  ],
};

export const vrindavanMeta = { name: "Vrindavan", style: "Pichwai heritage" };
