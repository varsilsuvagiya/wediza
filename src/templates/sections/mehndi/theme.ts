import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "mehndi" as VariantKey, enabled });

/**
 * Mehndi (મહેંદી, henna): cream paper, deep henna, leaf green and gold, in fine line art. The henna draws itself round the names, the
 * partner's initial hides in each palm and a vine leads through the ceremonies. Design: docs/research/mehndi-design-spec.md.
 */
export const mehndiTheme: TemplateConfig = {
  palette: {
    bg: "#fbf1dc",
    surface: "#fffaec",
    text: "#331a10",
    muted: "#6d4a3a",
    accent: "#7a2e14",
    accent2: "#4a5f1e",
    line: "#b8872f",
  },
  typography: {
    display: "gilda",
    body: "lora",
    script: "gilda",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "hennadraw" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("couple"),
    s("countdown"),
    s("welcome"),
    s("timeline"),
    s("rituals"),
    s("story"),
    s("gallery"),
    s("venue"),
    s("family"),
    s("travel"),
    s("dresscode"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const mehndiMeta = { name: "Mehndi", style: "Henna that draws itself" };
