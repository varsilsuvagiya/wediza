import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "abhla" as VariantKey, enabled });

/**
 * Abhla (આભલાં, the small mirrors of Kutchi embroidery): indigo and maroon cloth, bright threads and round mirrors that glint. Two
 * embroidered curtains part to show the names. Design: docs/research/abhla-design-spec.md.
 */
export const abhlaTheme: TemplateConfig = {
  palette: {
    bg: "#1b1846",
    surface: "#fff5e0",
    text: "#fdf0d8",
    muted: "#e6cdd4",
    accent: "#ffc247",
    accent2: "#6fe0cf",
    line: "#d92d6a",
  },
  typography: {
    display: "gloock",
    body: "jost",
    script: "gloock",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "mirrorcurtain" as TemplateConfig["motion"]["intro"] },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("welcome"),
    s("couple"),
    s("timeline"),
    s("rituals"),
    s("gallery"),
    s("story"),
    s("countdown"),
    s("venue"),
    s("dresscode"),
    s("family"),
    s("travel"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const abhlaMeta = { name: "Abhla", style: "Kutchi mirror-work embroidery" };
