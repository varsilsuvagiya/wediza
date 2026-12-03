import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "ayodhya" as VariantKey, enabled });

/**
 * Ayodhya · Siya Ram: a painted Ram Mandir in pink sandstone, saffron and temple gold. The invitation opens when the guest circles
 * the aarti thali before the temple doors, twice, and the doors swing open on a golden sanctum. The page colours come from the
 * template's own stylesheet (ayodhya.css on top of the shared culture base); the palette below is what the editor and the shared
 * sections see.
 */
export const ayodhyaTheme: TemplateConfig = {
  palette: {
    bg: "#fff6ec",
    surface: "#fbe9da",
    text: "#3a1e12",
    muted: "#7b5a47",
    accent: "#b3261e",
    accent2: "#b07a22",
    line: "#ead3c0",
  },
  typography: {
    display: "cinzel",
    body: "lora",
    script: "great-vibes",
    gu: "noto-serif-gujarati",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "aartithali" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("welcome", false),
    s("countdown"),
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

export const ayodhyaMeta = { name: "Ayodhya · Siya Ram", style: "Painted Ram Mandir at dusk" };
