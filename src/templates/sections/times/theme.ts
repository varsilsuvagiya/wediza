import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "times" as VariantKey, enabled });

/**
 * The Shaadi Times: the invitation as the front page of a newspaper, opened by a spinning "EXTRA! EXTRA!" paper.
 * The page colours come from the template's own stylesheet (times.css); the palette below is what the editor and the shared sections see.
 */
export const timesTheme: TemplateConfig = {
  palette: {
    bg: "#f2ebda",
    surface: "#fbf6e9",
    text: "#1b1a17",
    muted: "#3c3930",
    accent: "#b3221e",
    accent2: "#1b1a17",
    line: "#d6ccb4",
  },
  typography: {
    display: "playfair",
    body: "newsreader",
    script: "playfair",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "none",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "newsflash" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("countdown"),
    s("story"),
    s("gallery"),
    s("timeline"),
    s("rituals"),
    s("rsvp"),
    s("footer"),
    s("welcome", false),
    s("invitation", false),
    s("couple", false),
    s("family", false),
    s("venue", false),
    s("contact", false),
    s("dresscode", false),
    s("travel", false),
  ],
};

export const timesMeta = { name: "The Shaadi Times", style: "Newspaper front page" };
