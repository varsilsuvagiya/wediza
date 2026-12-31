import type { SectionConfig, SectionKey, TemplateConfig, VariantKey } from "../../engine/types";

const s = (key: SectionKey, enabled = true): SectionConfig => ({ key, variant: "patang" as VariantKey, enabled });

/**
 * Patang (પતંગ, Uttarayan): a clear winter sky, bright paper kites and the rooftops of an old Gujarati city. Two kites lift off and carry the
 * names up; the ceremonies hang as kites along one string. Design: docs/research/patang-design-spec.md.
 */
export const patangTheme: TemplateConfig = {
  palette: {
    bg: "#fffaf0",
    surface: "#ffffff",
    text: "#14304f",
    muted: "#3f5d7d",
    accent: "#a81f17",
    accent2: "#0a5f69",
    line: "#c4933c",
  },
  typography: {
    display: "fraunces",
    body: "figtree",
    script: "fraunces",
    gu: "mukta-vaani",
    hi: "hind",
    scale: 1,
    labelCase: "upper",
  },
  radius: "soft",
  background: { pattern: "none", frame: "none" },
  motion: { preset: "gentle", intro: "kitelift" },
  layout: "scroll",
  nav: false,
  sections: [
    s("hero"),
    s("welcome"),
    s("invitation"),
    s("countdown"),
    s("timeline"),
    s("couple"),
    s("rituals"),
    s("dresscode"),
    s("story"),
    s("gallery"),
    s("family"),
    s("venue"),
    s("travel"),
    s("rsvp"),
    s("contact"),
    s("footer"),
  ],
};

export const patangMeta = { name: "Patang", style: "Uttarayan kites over old-city rooftops" };
