import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "safedrann" as VariantKey, enabled });

/**
 * Safed Rann · White Desert of Kutch: a full-moon wedding on the salt, in salt white, moonlight silver-blue, indigo night, Kutchi red and
 * marigold with black embroidery and mirror glints. The invitation opens on a bhunga at dusk: drag the moon up into the sky, then tap the
 * carved door to step inside. The page colours come from the template's own stylesheet (safedrann.css on top of the shared culture
 * base); the palette below is what the editor and the shared sections see.
 */
export const safedrannTheme: TemplateConfig = {
  palette: {
    bg: "#f5f3ee",
    surface: "#eceae4",
    text: "#1d2433",
    muted: "#4d5463",
    accent: "#b3261e",
    accent2: "#c98a2b",
    line: "#dedbd2",
  },
  typography: {
    display: "marcellus",
    body: "rasa",
    script: "great-vibes",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "none",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "moonrise" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("countdown"),
    s("couple"),
    s("welcome", false),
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

export const safedrannMeta = { name: "Safed Rann · White Desert of Kutch", style: "A full-moon wedding on the white salt" };
