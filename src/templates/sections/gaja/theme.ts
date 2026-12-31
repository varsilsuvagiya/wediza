import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "gaja" as VariantKey, enabled });

/**
 * Gaja (ગજ, the elephant): royal crimson, ivory and gold. Two painted elephants raise their trunks with garlands that meet in an arch over
 * the names; the ceremonies walk past as a procession of banners. Design: docs/research/gaja-design-spec.md.
 */
export const gajaTheme: TemplateConfig = {
  palette: {
    bg: "#fbf3e2",
    surface: "#fffaf0",
    text: "#3b0d14",
    muted: "#6d3f46",
    accent: "#8c0b28",
    accent2: "#7a5008",
    line: "#b8862b",
  },
  typography: {
    display: "rozha",
    body: "lora",
    script: "rozha",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "elephantgarland" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("welcome"),
    s("timeline"),
    s("invitation"),
    s("couple"),
    s("countdown"),
    s("rituals"),
    s("story"),
    s("gallery"),
    s("dresscode"),
    s("family"),
    s("venue"),
    s("travel"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const gajaMeta = { name: "Gaja", style: "Two elephants raise a garland arch" };
