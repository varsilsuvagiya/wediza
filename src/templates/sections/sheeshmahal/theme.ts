import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "sheeshmahal" as VariantKey, enabled });

/**
 * Sheesh Mahal · Palace of Mirrors: a painted Mughal–Rajput palace of a thousand mirrors on night blue, with ivory cards and gold.
 * The invitation opens on a dark mirror hall with one candle: press and hold it and the whole palace lights up, with live mirror
 * glints that follow the guest's pointer or the tilt of the phone. The page colours come from the template's own stylesheet
 * (sheeshmahal.css on top of the shared culture base); the palette below is what the editor and the shared sections see.
 */
export const sheeshmahalTheme: TemplateConfig = {
  palette: {
    bg: "#fbf6ec",
    surface: "#f3ead8",
    text: "#2b1b12",
    muted: "#6b5646",
    accent: "#9e1b32",
    accent2: "#b8892f",
    line: "#e6dcc6",
  },
  typography: {
    display: "cormorant",
    body: "cormorant",
    script: "pinyon",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "none",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "candlehold" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("timeline"),
    s("countdown"),
    s("story"),
    s("gallery"),
    s("family"),
    s("venue"),
    s("rsvp"),
    s("footer"),
    s("welcome", false),
    s("couple", false),
    s("contact", false),
    s("rituals", false),
    s("dresscode", false),
    s("travel", false),
  ],
};

export const sheeshmahalMeta = { name: "Sheesh Mahal · Palace of Mirrors", style: "Palace of mirrors, lit by one candle" };
