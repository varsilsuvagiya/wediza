import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "palace" as VariantKey, enabled });

/**
 * Royal Palace: a lake-palace invitation in four looks (royal, minimal, romantic, destination), opened through arched palace doors.
 * The page colours come from the template's own stylesheet (palace.css); the palette below is what the editor and the shared sections see.
 */
export const palaceTheme: TemplateConfig = {
  palette: {
    bg: "#fbf5ea",
    surface: "#fffdf8",
    text: "#2a1616",
    muted: "#7d6a62",
    accent: "#6e151c",
    accent2: "#c9a36a",
    line: "#e7d6cd",
  },
  typography: {
    display: "cormorant",
    body: "manrope",
    script: "pinyon",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "round",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "palacedoors" },
  layout: "scroll",
  nav: false,
  look: "royal",
  sections: [
    s("hero"),
    s("story"),
    s("countdown"),
    s("timeline"),
    s("family"),
    s("gallery"),
    s("venue"),
    s("travel"),
    s("rsvp"),
    s("footer"),
    s("welcome", false),
    s("invitation", false),
    s("couple", false),
    s("contact", false),
    s("rituals", false),
    s("dresscode", false),
  ],
};

export const palaceMeta = { name: "Royal Palace", style: "Lake palace, four looks" };
