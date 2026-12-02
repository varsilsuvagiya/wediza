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

/** Sage & Silk (minimal-004) template config. Owned by this template folder. */
export const sageTheme: TemplateConfig = {
  palette: {
    bg: "#FAF8F1",
    surface: "#EAE5D9",
    text: "#3E433D",
    muted: "#5C625A",
    accent: "#667B68",
    accent2: "#C6AE82",
    line: "#D5CBB9",
  },
  typography: {
    display: "lora",
    body: "manrope",
    script: "lora",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "none",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "silkribbon" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero", "sage"),
    s("couple", "sage"),
    s("story", "sage"),
    s("countdown", "sage"),
    s("timeline", "sage"),
    s("venue", "sage"),
    s("gallery", "sage"),
    s("family", "sage"),
    s("rsvp", "sage"),
    s("footer", "sage"),
    s("contact", "sage", false),
    s("welcome", "sage", false),
    s("invitation", "sage", false),
    s("rituals", "sage", false),
    s("dresscode", "sage", false),
    s("travel", "sage", false),
  ],
};

export const sageMeta = { name: "Sage & Silk", style: "Modern & Minimal" };
