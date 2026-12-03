import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "kesar" as VariantKey, enabled });

/** Kesar: a painted courtyard, sage and cream, rose script and illustrated couples for every celebration. */
export const kesarTheme: TemplateConfig = {
  palette: {
    bg: "#f9f6f1",
    surface: "#f9f4ec",
    text: "#3c2c20",
    muted: "#756357",
    accent: "#931f36",
    accent2: "#cb994d",
    line: "#e6c799",
  },
  typography: {
    display: "cormorant-infant",
    body: "cormorant",
    script: "great-vibes",
    gu: "noto-serif-gujarati",
    hi: "tiro-devanagari",
    scale: 1,
    labelCase: "upper",
  },
  radius: "round",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "sageenvelope" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("countdown"),
    s("timeline"),
    s("welcome"),
    s("family"),
    s("venue"),
    s("gallery", false),
    s("rsvp", false),
    s("footer"),
    s("invitation", false),
    s("couple", false),
    s("story", false),
    s("contact", false),
    s("rituals", false),
    s("dresscode", false),
    s("travel", false),
  ],
};

export const kesarMeta = { name: "Kesar", style: "Illustrated celebrations" };
