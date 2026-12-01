import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, variant: VariantKey, enabled = true): SectionConfig => ({ key, variant, enabled });

/** Midnight Royale (royal-003) template config. Owned by this template folder. */
export const midnightTheme: TemplateConfig = {
  palette: { bg: "#0A1225", surface: "#101B35", text: "#F5F0E6", muted: "#E9D9AE", accent: "#D6B66D", accent2: "#243B67", line: "#3A5384" },
  typography: { display: "gilda", body: "instrument", script: "gilda", gu: "noto-serif-gujarati", hi: "noto-serif-devanagari", scale: 1.05, labelCase: "upper" },
  radius: "none",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "celestial" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero", "midnight"), s("invitation", "midnight"), s("couple", "midnight"), s("story", "midnight"), s("countdown", "midnight"), s("timeline", "midnight"),
    s("venue", "midnight"), s("gallery", "midnight"), s("family", "midnight"), s("rsvp", "midnight"), s("contact", "midnight"), s("footer", "midnight"),
    s("welcome", "midnight", false), s("rituals", "midnight", false), s("dresscode", "midnight", false), s("travel", "midnight", false),
  ],
};

export const midnightMeta = { name: "Midnight Royale", style: "Celestial Royal" };
