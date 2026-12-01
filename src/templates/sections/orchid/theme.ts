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

/** Orchid Elegance (floral-002) template config. Owned by this template folder. */
export const orchidTheme: TemplateConfig = {
  palette: {
    bg: "#FFFEFA",
    surface: "#F5F3EC",
    text: "#343630",
    muted: "#6E6A60",
    accent: "#687B69",
    accent2: "#A8B5A0",
    line: "#D5C19A",
  },
  typography: {
    display: "cormorant-infant",
    body: "dm-sans",
    script: "cormorant-infant",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1.05,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "orchidenvelope" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero", "orchid"),
    s("couple", "orchid"),
    s("story", "orchid"),
    s("timeline", "orchid"),
    s("countdown", "orchid"),
    s("venue", "orchid"),
    s("gallery", "orchid"),
    s("family", "orchid"),
    s("rsvp", "orchid"),
    s("contact", "orchid"),
    s("footer", "orchid"),
    s("invitation", "orchid", false),
    s("welcome", "orchid", false),
    s("rituals", "orchid", false),
    s("dresscode", "orchid", false),
    s("travel", "orchid", false),
  ],
};

export const orchidMeta = {
  name: "Orchid Elegance",
  style: "Floral & Romantic",
};
