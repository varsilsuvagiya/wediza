import type {
  SectionConfig,
  SectionKey,
  TemplateConfig,
  VariantKey,
} from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({
  key,
  variant: "dakshin" as VariantKey,
  enabled,
});

/** Dakshin: South Indian, cream watercolour florals, maroon and antique gold, temple bells and illustrated events. */
export const dakshinTheme: TemplateConfig = {
  palette: {
    bg: "#fcf8f2",
    surface: "#ffffff",
    text: "#3d0f17",
    muted: "#744d54",
    accent: "#b6203a",
    accent2: "#7a1526",
    line: "#e8d1ba",
  },
  typography: {
    display: "cinzel",
    body: "cormorant",
    script: "great-vibes",
    gu: "noto-serif-gujarati",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "round",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "maroonenvelope" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("countdown"),
    s("timeline"),
    s("dresscode"),
    s("gallery"),
    s("family"),
    s("venue"),
    s("rsvp"),
    s("footer"),
    s("welcome", false),
    s("invitation", false),
    s("couple", false),
    s("story", false),
    s("contact", false),
    s("rituals", false),
    s("travel", false),
  ],
};

export const dakshinMeta = { name: "Dakshin", style: "South Indian heritage" };
