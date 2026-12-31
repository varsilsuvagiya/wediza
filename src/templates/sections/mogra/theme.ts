import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "mogra" as VariantKey, enabled });

/**
 * Mogra (મોગરો, jasmine): a moonlit night in deep blue-green, white jasmine, silver and soft gold. A curtain of jasmine strings parts to
 * show the moon with the names, and each ceremony hangs from strings of its own. Design: docs/research/mogra-design-spec.md.
 */
export const mograTheme: TemplateConfig = {
  palette: {
    bg: "#0c2b31",
    surface: "#133a41",
    text: "#f1f3e9",
    muted: "#bdd0cf",
    accent: "#ecd9a4",
    accent2: "#cfe2e4",
    line: "#9fb6b8",
  },
  typography: {
    display: "marcellus",
    body: "figtree",
    script: "marcellus",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "jasmineparting" as TemplateConfig["motion"]["intro"] },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("welcome"),
    s("invitation"),
    s("countdown"),
    s("couple"),
    s("story"),
    s("timeline"),
    s("dresscode"),
    s("rituals"),
    s("gallery"),
    s("family"),
    s("venue"),
    s("travel"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const mograMeta = { name: "Mogra", style: "Jasmine strings under a full moon" };
