import type {
  SectionConfig,
  SectionKey,
  TemplateConfig,
  VariantKey,
} from "../../engine/types";

const s = (
  key: SectionKey,
  variant: VariantKey,
  enabled = true,
): SectionConfig => ({ key, variant, enabled });

/** Rose Garden (floral-001) template config. Owned by this template folder. */
export const roseTheme: TemplateConfig = {
  palette: {
    bg: "#FFF9F4",
    surface: "#FFFFFF",
    text: "#62434A",
    muted: "#536957",
    accent: "#C98791",
    accent2: "#A6AE98",
    line: "#D7B98A",
  },
  typography: {
    display: "fraunces",
    body: "manrope",
    script: "fraunces",
    gu: "noto-serif-gujarati",
    hi: "noto-serif-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "roseenvelope" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero", "rose"),
    s("couple", "rose"),
    s("story", "rose"),
    s("countdown", "rose"),
    s("timeline", "rose"),
    s("venue", "rose"),
    s("gallery", "rose"),
    s("family", "rose"),
    s("rsvp", "rose"),
    s("contact", "rose"),
    s("footer", "rose"),
    s("invitation", "rose", false),
    s("welcome", "rose", false),
    s("rituals", "rose", false),
    s("dresscode", "rose", false),
    s("travel", "rose", false),
  ],
};

export const roseMeta = { name: "Rose Garden", style: "Floral & Romantic" };
