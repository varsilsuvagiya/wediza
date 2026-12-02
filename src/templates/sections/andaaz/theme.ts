import type {
  SectionConfig,
  SectionKey,
  TemplateConfig,
  VariantKey,
} from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({
  key,
  variant: "andaaz" as VariantKey,
  enabled,
});

/** Andaaz: a warm, gold-toned invitation framed by a carved doorway and antique florals. */
export const andaazTheme: TemplateConfig = {
  palette: {
    bg: "#f7f1e5",
    surface: "#fffaf1",
    text: "#35312b",
    muted: "#777169",
    accent: "#c5a358",
    accent2: "#735107",
    line: "#ddcfae",
  },
  typography: {
    display: "marcellus",
    body: "manrope",
    script: "great-vibes",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "none" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("countdown"),
    s("venue"),
    s("rsvp"),
    s("family"),
    s("footer"),
    s("welcome", false),
    s("couple", false),
    s("story", false),
    s("timeline", false),
    s("gallery", false),
    s("contact", false),
    s("rituals", false),
    s("dresscode", false),
    s("travel", false),
  ],
};

export const andaazMeta = { name: "Andaaz", style: "Warm heritage" };
