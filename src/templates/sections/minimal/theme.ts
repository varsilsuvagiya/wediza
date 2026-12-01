import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, variant: VariantKey, enabled = true): SectionConfig => ({ key, variant, enabled });

/** The Minimal Edit (minimal-001) template config. Owned by this template folder. */
export const minimalTheme: TemplateConfig = {
  palette: { bg: "#FFFFFF", surface: "#F8F7F3", text: "#171717", muted: "#454545", accent: "#C6AD83", accent2: "#99958D", line: "#EAE8E1" },
  typography: { display: "noto-serif-display", body: "inter", script: "noto-serif-display", gu: "noto-serif-gujarati", hi: "noto-serif-devanagari", scale: 1, labelCase: "upper" },
  radius: "none",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "typeset" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero", "minimal"), s("couple", "minimal"), s("story", "minimal"), s("countdown", "minimal"), s("timeline", "minimal"), s("venue", "minimal"),
    s("gallery", "minimal"), s("family", "minimal"), s("rsvp", "minimal"), s("footer", "minimal"),
    s("invitation", "minimal", false), s("welcome", "minimal", false), s("rituals", "minimal", false), s("dresscode", "minimal", false), s("travel", "minimal", false), s("contact", "minimal", false),
  ],
};

export const minimalMeta = { name: "The Minimal Edit", style: "Modern & Minimal" };
