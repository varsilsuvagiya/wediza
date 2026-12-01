import type {
  SectionConfig,
  SectionKey,
  TemplateConfig,
  VariantKey,
} from "../../engine/types";

const s = (
  key: SectionKey,
  variant: VariantKey,
  enabled = true,
): SectionConfig => ({ key, variant, enabled });

/** Monochrome Love (minimal-003) template config. Owned by this template folder. */
export const monoTheme: TemplateConfig = {
  palette: {
    bg: "#FFFFFF",
    surface: "#F3F0E9",
    text: "#080808",
    muted: "#444444",
    accent: "#202020",
    accent2: "#A7A7A7",
    line: "#D8D8D8",
  },
  typography: {
    display: "antic-didone",
    body: "hanken-grotesk",
    script: "antic-didone",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "none",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "weddingfilm" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero", "mono"),
    s("couple", "mono"),
    s("story", "mono"),
    s("countdown", "mono"),
    s("timeline", "mono"),
    s("venue", "mono"),
    s("gallery", "mono"),
    s("family", "mono"),
    s("rsvp", "mono"),
    s("footer", "mono"),
    s("welcome", "mono", false),
    s("contact", "mono", false),
    s("invitation", "mono", false),
    s("rituals", "mono", false),
    s("dresscode", "mono", false),
    s("travel", "mono", false),
  ],
};

export const monoMeta = { name: "Monochrome Love", style: "Modern & Minimal" };
