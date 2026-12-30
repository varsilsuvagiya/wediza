import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "kamal" as VariantKey, enabled });

/**
 * Kamal (કમળ, lotus): a pond of deep green-blue, lotus pink, cream and gold, painted in the spirit of pichwai cloth, with no deity. A bud
 * opens into the lotus under the names, and the celebrations follow one another along the water. Design: docs/research/kamal-design-spec.md.
 */
export const kamalTheme: TemplateConfig = {
  palette: {
    bg: "#fbf2e0",
    surface: "#fff9ec",
    text: "#123238",
    muted: "#426366",
    accent: "#a32a5a",
    accent2: "#0f5a5e",
    line: "#c39a45",
  },
  typography: {
    display: "italiana",
    body: "newsreader",
    script: "italiana",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "lotusbloom" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("welcome"),
    s("couple"),
    s("invitation"),
    s("timeline"),
    s("countdown"),
    s("rituals"),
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

export const kamalMeta = { name: "Kamal", style: "A lotus that opens on still water" };
