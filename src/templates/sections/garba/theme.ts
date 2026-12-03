import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "garba" as VariantKey, enabled });

/**
 * Garba Nights: a Gujarati wedding in nine nights of colour. The invitation opens with a dandiya game; magenta, plum and marigold,
 * bandhani dots, a circle of guests and chaniya-choli event cards. The page colours come from the template's own stylesheet
 * (garba.css on top of the shared culture base); the palette below is what the editor and the shared sections see.
 */
export const garbaTheme: TemplateConfig = {
  palette: {
    bg: "#fff3e3",
    surface: "#ffffff",
    text: "#3b0b2e",
    muted: "#7a5568",
    accent: "#d6246e",
    accent2: "#f2a413",
    line: "#e4c8c8",
  },
  typography: {
    display: "fraunces",
    body: "manrope",
    script: "great-vibes",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "round",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "dandiya" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("story"),
    s("rituals"),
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
    s("dresscode", false),
  ],
};

export const garbaMeta = { name: "Garba Nights", style: "Gujarati navratri colour" };
