import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "velvetbox" as VariantKey, enabled });

/**
 * The Velvet Box: a photoreal luxury unboxing in emerald velvet, champagne gold and ivory deckled paper. The invitation opens in two
 * steps: pull the satin bow down, then swipe up to lift the lid; the tissue parts and a gold-foil monogram card rises. The page
 * colours come from the template's own stylesheet (velvetbox.css on top of the shared culture base); the palette below is what the
 * editor and the shared sections see.
 */
export const velvetboxTheme: TemplateConfig = {
  palette: {
    bg: "#f7f2e8",
    surface: "#efe7d8",
    text: "#2b2a26",
    muted: "#6a665c",
    accent: "#0e4a38",
    accent2: "#a8823e",
    line: "#e0d6c0",
  },
  typography: {
    display: "playfair",
    body: "jost",
    script: "pinyon",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "none",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "unboxing" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("countdown"),
    s("welcome", false),
    s("couple"),
    s("family"),
    s("timeline"),
    s("story"),
    s("gallery"),
    s("venue"),
    s("rsvp"),
    s("footer"),
    s("contact", false),
    s("rituals", false),
    s("dresscode", false),
    s("travel", false),
  ],
};

export const velvetboxMeta = { name: "The Velvet Box", style: "Luxury unboxing in emerald velvet" };
