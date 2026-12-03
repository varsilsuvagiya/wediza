import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "filmy" as VariantKey, enabled });

/**
 * Filmy Forever: the wedding as a Bollywood blockbuster, in near-black wine, velvet red and gold. The invitation opens on closed red
 * curtains and a film leader (3, 2, 1) before the curtains part; the page is a poster, a certificate of love, rolling credits, a plot in
 * three acts, clapperboard scenes, stills in marquee frames, an original soundtrack of the events, a box office with a cinema seat map for
 * the RSVP, early reviews and "THE END". The page colours come from the template's own stylesheet (filmy.css); the palette below is what
 * the editor and the shared sections see.
 */
export const filmyTheme: TemplateConfig = {
  palette: {
    bg: "#120708",
    surface: "#1c0a0c",
    text: "#fff1d6",
    muted: "#bfae92",
    accent: "#f5c542",
    accent2: "#ff5c8a",
    line: "#4a2a1c",
  },
  typography: {
    display: "rozha",
    body: "manrope",
    script: "pinyon",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "none",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "filmleader" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("countdown"),
    s("family"),
    s("story"),
    s("invitation"),
    s("gallery"),
    s("timeline"),
    s("rsvp"),
    s("contact"),
    s("footer"),
    s("welcome", false),
    s("couple", false),
    s("venue", false),
    s("rituals", false),
    s("dresscode", false),
    s("travel", false),
  ],
};

export const filmyMeta = { name: "Filmy Forever", style: "Bollywood blockbuster" };
