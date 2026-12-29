import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "gharcholu" as VariantKey, enabled });

/**
 * Gharcholu (ઘરચોળું, the bridal silk): the invitation as one bridal sari. Ivory silk, vermilion silk with a grid of gold zari, and the pallu as
 * the finale. The opening is a tied cloth that the guest pulls open. Design: docs/research/gharcholu-design-spec.md.
 */
export const gharcholuTheme: TemplateConfig = {
  palette: {
    bg: "#fbf4e6",
    surface: "#fffaf0",
    text: "#2a0e0c",
    muted: "#6b4a3f",
    accent: "#a3150f",
    accent2: "#1d6b43",
    line: "#b8862c",
  },
  typography: {
    display: "noto-serif-display",
    body: "lora",
    script: "noto-serif-display",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "silkties" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("welcome"),
    s("rituals"),
    s("invitation"),
    s("timeline"),
    s("couple"),
    s("countdown"),
    s("gallery"),
    s("story"),
    s("family"),
    s("venue"),
    s("travel"),
    s("dresscode"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const gharcholuMeta = { name: "Gharcholu", style: "Bridal silk, vermilion and gold zari" };
