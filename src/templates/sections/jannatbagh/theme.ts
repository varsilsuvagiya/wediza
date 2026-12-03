import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "jannatbagh" as VariantKey, enabled });

/**
 * Jannat Bagh: a white-marble Mughal garden of roses, cypress and running water in emerald, ruby and gold. The invitation
 * opens by turning a brass fountain wheel until water fills the channel and the garden blooms. The page colours come from
 * the template's own stylesheet (jannatbagh.css on top of the shared culture base); the palette below is what the editor and
 * the shared sections see.
 */
export const jannatbagTheme: TemplateConfig = {
  palette: {
    bg: "#fbf8f2",
    surface: "#f4efe6",
    text: "#24302a",
    muted: "#5c6a62",
    accent: "#9e1b32",
    accent2: "#a8823e",
    line: "#d9d6cc",
  },
  typography: {
    display: "marcellus",
    body: "cormorant",
    script: "great-vibes",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "wheelturn" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("welcome", false),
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
    s("contact", false),
    s("rituals", false),
    s("dresscode", false),
    s("travel", false),
  ],
};

export const jannatbagMeta = { name: "Jannat Bagh", style: "Mughal garden of fountains" };
