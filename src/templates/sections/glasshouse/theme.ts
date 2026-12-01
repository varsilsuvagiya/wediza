import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, variant: VariantKey, enabled = true): SectionConfig => ({ key, variant, enabled });

/** Garden Romance (floral-004) template config. Owned by this template folder. */
export const glasshouseTheme: TemplateConfig = {
  palette: { bg: "#F8F5EC", surface: "#FFFFFF", text: "#244B3A", muted: "#4F5E52", accent: "#173A2D", accent2: "#788B64", line: "#CBB486" },
  typography: { display: "newsreader", body: "manrope", script: "newsreader", gu: "noto-serif-gujarati", hi: "noto-serif-devanagari", scale: 1, labelCase: "upper" },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "glassdoors" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero", "glasshouse"), s("couple", "glasshouse"), s("story", "glasshouse"), s("timeline", "glasshouse"), s("venue", "glasshouse"), s("countdown", "glasshouse"),
    s("gallery", "glasshouse"), s("family", "glasshouse"), s("rsvp", "glasshouse"), s("contact", "glasshouse"), s("footer", "glasshouse"),
    s("invitation", "glasshouse", false), s("welcome", "glasshouse", false), s("rituals", "glasshouse", false), s("dresscode", "glasshouse", false), s("travel", "glasshouse", false),
  ],
};

export const glasshouseMeta = { name: "Garden Romance", style: "Floral & Romantic" };
