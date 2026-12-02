import type {
  SectionConfig,
  SectionKey,
  TemplateConfig,
  VariantKey,
} from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({
  key,
  variant: "cathedral" as VariantKey,
  enabled,
});

/** Cathedral: black and white editorial, monochrome photography, polaroids and a black envelope sealed in gold. */
export const cathedralTheme: TemplateConfig = {
  palette: {
    bg: "#ffffff",
    surface: "#f4f4f4",
    text: "#020202",
    muted: "#717171",
    accent: "#020202",
    accent2: "#d4af37",
    line: "#dedede",
  },
  typography: {
    display: "playfair",
    body: "inter",
    script: "great-vibes",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "none",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "noirenvelope" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("countdown"),
    s("timeline"),
    s("venue", false),
    s("gallery"),
    s("rsvp"),
    s("footer"),
    s("welcome", false),
    s("couple", false),
    s("story", false),
    s("family", false),
    s("contact", false),
    s("rituals", false),
    s("dresscode", false),
    s("travel", false),
  ],
};

export const cathedralMeta = { name: "Cathedral", style: "Black & white editorial" };
