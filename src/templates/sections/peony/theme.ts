import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, variant: VariantKey, enabled = true): SectionConfig => ({ key, variant, enabled });

/** Blush Bloom (floral-003) template config. Owned by this template folder. */
export const peonyTheme: TemplateConfig = {
  palette: { bg: "#FFF8EF", surface: "#FFFFFF", text: "#754957", muted: "#6E5560", accent: "#D994A5", accent2: "#9BAA91", line: "#D6B47C" },
  typography: { display: "instrument-serif", body: "dm-sans", script: "instrument-serif", gu: "noto-serif-gujarati", hi: "tiro-devanagari", scale: 1.05, labelCase: "upper" },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "bloom" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero", "peony"), s("couple", "peony"), s("story", "peony"), s("countdown", "peony"), s("timeline", "peony"), s("venue", "peony"),
    s("gallery", "peony"), s("family", "peony"), s("rsvp", "peony"), s("footer", "peony"), s("contact", "peony"),
    s("invitation", "peony", false), s("welcome", "peony", false), s("rituals", "peony", false), s("dresscode", "peony", false), s("travel", "peony", false),
  ],
};

export const peonyMeta = { name: "Blush Bloom", style: "Floral & Romantic" };
