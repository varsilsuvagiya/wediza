import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, variant: VariantKey, enabled = true): SectionConfig => ({ key, variant, enabled });

/** Lavender Dreams (floral-005) template config. Owned by this template folder. */
export const lavenderTheme: TemplateConfig = {
  palette: { bg: "#FBF7F0", surface: "#FFFFFF", text: "#342544", muted: "#5A4F66", accent: "#76549C", accent2: "#BCA4DA", line: "#D4B77C" },
  typography: { display: "castoro", body: "jost", script: "castoro", gu: "noto-serif-gujarati", hi: "noto-serif-devanagari", scale: 1, labelCase: "upper" },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "nightfall" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero", "lavender"), s("story", "lavender"), s("couple", "lavender"), s("countdown", "lavender"), s("timeline", "lavender"), s("venue", "lavender"),
    s("gallery", "lavender"), s("family", "lavender"), s("rsvp", "lavender"), s("contact", "lavender"), s("footer", "lavender"),
    s("invitation", "lavender", false), s("welcome", "lavender", false), s("rituals", "lavender", false), s("dresscode", "lavender", false), s("travel", "lavender", false),
  ],
};

export const lavenderMeta = { name: "Lavender Dreams", style: "Floral & Romantic" };
