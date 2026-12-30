import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "varghodo" as VariantKey, enabled });

/**
 * Varghodo (વરઘોડો, the groom's procession): night blue, gold, vermilion and rose in flat cut paper. A festive gate opens on the street, the
 * procession walks in with drum and shehnai, and the ceremonies follow along the road. Design: docs/research/varghodo-design-spec.md.
 */
export const varghodoTheme: TemplateConfig = {
  palette: {
    bg: "#121a44",
    surface: "#1b2457",
    text: "#fbeed4",
    muted: "#cdc6e6",
    accent: "#f2c45a",
    accent2: "#ff9d7d",
    line: "#c99a43",
  },
  typography: {
    display: "prata",
    body: "lora",
    script: "prata",
    gu: "rasa",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "gateopen" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("invitation"),
    s("couple"),
    s("welcome"),
    s("rituals"),
    s("timeline"),
    s("countdown"),
    s("story"),
    s("gallery"),
    s("family"),
    s("venue"),
    s("travel"),
    s("dresscode"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const varghodoMeta = { name: "Varghodo", style: "Night procession, gates and marigolds" };
