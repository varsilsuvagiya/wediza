import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "pithi" as VariantKey, enabled });

/**
 * Pithi (પીઠી, haldi): turmeric cream, marigold, leaf green and brass. A shower of petals out of a bowl of pithi settles into a flower ring
 * round the names; marigold strings run down the page. Design: docs/research/pithi-design-spec.md.
 */
export const pithiTheme: TemplateConfig = {
  palette: {
    bg: "#fdf0c8",
    surface: "#fff8e2",
    text: "#3a2408",
    muted: "#6e5224",
    accent: "#9c3d06",
    accent2: "#2f5d1e",
    line: "#b8862b",
  },
  typography: {
    display: "young-serif",
    body: "hanken-grotesk",
    script: "young-serif",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "pithishower" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("welcome"),
    s("invitation"),
    s("couple"),
    s("timeline"),
    s("dresscode"),
    s("countdown"),
    s("rituals"),
    s("story"),
    s("gallery"),
    s("family"),
    s("venue"),
    s("travel"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const pithiMeta = { name: "Pithi", style: "A shower of marigold and haldi" };
