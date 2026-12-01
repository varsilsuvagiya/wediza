import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, variant: VariantKey, enabled = true): SectionConfig => ({ key, variant, enabled });

/** Velvet Maharaja (royal-005) template config. Owned by this template folder. */
export const velvetTheme: TemplateConfig = {
  palette: { bg: "#EDE1CB", surface: "#F7F0E4", text: "#30231D", muted: "#453026", accent: "#641D32", accent2: "#4A1425", line: "#B99554" },
  typography: { display: "rufina", body: "manrope", script: "pinyon", gu: "noto-serif-gujarati", hi: "tiro-devanagari", scale: 1, labelCase: "upper" },
  radius: "none",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "velvetbox" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero", "velvet"), s("welcome", "velvet"), s("couple", "velvet"), s("story", "velvet"), s("countdown", "velvet"), s("timeline", "velvet"),
    s("venue", "velvet"), s("gallery", "velvet"), s("family", "velvet"), s("rsvp", "velvet"), s("contact", "velvet"), s("footer", "velvet"),
    s("invitation", "velvet", false), s("rituals", "velvet", false), s("dresscode", "velvet", false), s("travel", "velvet", false),
  ],
};

export const velvetMeta = { name: "Velvet Maharaja", style: "Heirloom Royal" };
