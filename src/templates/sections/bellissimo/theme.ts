import type {
  SectionConfig,
  SectionKey,
  TemplateConfig,
  VariantKey,
} from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({
  key,
  variant: "bellissimo" as VariantKey,
  enabled,
});

/** Bellissimo: deep navy and gold foil, a wax-sealed envelope, lilac paper and soft floral linework. */
export const bellissimoTheme: TemplateConfig = {
  palette: {
    bg: "#112a46",
    surface: "#1a3e66",
    text: "#f8f6f2",
    muted: "#a5c4e0",
    accent: "#ffe27a",
    accent2: "#d4af37",
    line: "#7a6a3c",
  },
  typography: {
    display: "cormorant",
    body: "inter",
    script: "great-vibes",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "waxenvelope" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("welcome"),
    s("invitation"),
    s("couple", false),
    s("story"),
    s("countdown"),
    s("timeline"),
    s("venue"),
    s("family", false),
    s("gallery"),
    s("rsvp"),
    s("contact"),
    s("footer"),
    s("rituals", false),
    s("dresscode", false),
    s("travel", false),
  ],
};

export const bellissimoMeta = { name: "Bellissimo", style: "Navy & gold romance" };
