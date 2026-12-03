import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "haveli" as VariantKey, enabled });

/**
 * Haveli Gramophone: a 1940s royal haveli family album in maroon, bottle green, old gold, ivory and sepia. The invitation opens
 * by dropping the needle on a gramophone. The page colours come from the template's own stylesheet (haveli.css on top of the
 * shared culture base); the palette below is what the editor and the shared sections see.
 */
export const haveliTheme: TemplateConfig = {
  palette: {
    bg: "#f4ead5",
    surface: "#eadcc0",
    text: "#2e2219",
    muted: "#7a6a58",
    accent: "#6e1a1f",
    accent2: "#a8823e",
    line: "#d9c9a8",
  },
  typography: {
    display: "playfair",
    body: "cormorant",
    script: "pinyon",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "none",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "needledrop" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("countdown"),
    s("couple"),
    s("family"),
    s("timeline"),
    s("story"),
    s("gallery"),
    s("venue"),
    s("rsvp"),
    s("footer"),
    s("welcome", false),
    s("contact", false),
    s("rituals", false),
    s("dresscode", false),
    s("travel", false),
  ],
};

export const haveliMeta = { name: "Haveli Gramophone", style: "1940s royal haveli in sepia" };
