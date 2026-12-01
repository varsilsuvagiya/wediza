import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, variant: VariantKey, enabled = true): SectionConfig => ({ key, variant, enabled });

/** Ivory Dynasty (royal-004) template config. Owned by this template folder. */
export const ivoryTheme: TemplateConfig = {
  palette: { bg: "#F7F3EA", surface: "#FFFFFF", text: "#292722", muted: "#74695C", accent: "#A88B54", accent2: "#EFE7D8", line: "#C6A66A" },
  typography: { display: "libre-caslon-display", body: "manrope", script: "cormorant", gu: "noto-serif-gujarati", hi: "tiro-devanagari", scale: 1, labelCase: "upper" },
  radius: "none",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "card" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero", "ivory"), s("invitation", "ivory"), s("couple", "ivory"), s("story", "ivory"), s("timeline", "ivory"), s("countdown", "ivory"),
    s("venue", "ivory"), s("gallery", "ivory"), s("family", "ivory"), s("rsvp", "ivory"), s("contact", "ivory"), s("footer", "ivory"),
    s("welcome", "ivory", false), s("rituals", "ivory", false), s("dresscode", "ivory", false), s("travel", "ivory", false),
  ],
};

export const ivoryMeta = { name: "Ivory Dynasty", style: "Editorial Royal" };
