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

/** Terra Modern (minimal-002) template config. Owned by this template folder. */
export const terraTheme: TemplateConfig = {
  palette: {
    bg: "#F7F1E7",
    surface: "#E9DFCF",
    text: "#48352C",
    muted: "#5E4739",
    accent: "#B76549",
    accent2: "#73785A",
    line: "#D9C2A0",
  },
  typography: {
    display: "young-serif",
    body: "figtree",
    script: "young-serif",
    gu: "noto-serif-gujarati",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "sunarch" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero", "terra"),
    s("couple", "terra"),
    s("story", "terra"),
    s("countdown", "terra"),
    s("timeline", "terra"),
    s("venue", "terra"),
    s("gallery", "terra"),
    s("family", "terra"),
    s("rsvp", "terra"),
    s("footer", "terra"),
    s("invitation", "terra", false),
    s("contact", "terra", false),
    s("welcome", "terra", false),
    s("rituals", "terra", false),
    s("dresscode", "terra", false),
    s("travel", "terra", false),
  ],
};

export const terraMeta = { name: "Terra Modern", style: "Modern & Minimal" };
