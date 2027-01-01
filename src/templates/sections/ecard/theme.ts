import { sectionKeys, type TemplateConfig } from "../../engine/types";

/** Config of a card: only the card itself (the other sections exist but are off), no opening and no menu. */
export function cardTheme(palette: TemplateConfig["palette"], typography: Omit<TemplateConfig["typography"], "scale" | "labelCase">): TemplateConfig {
  return {
    palette,
    typography: { ...typography, scale: 1, labelCase: "normal" },
    radius: "none",
    background: { pattern: "none", frame: "none" },
    motion: { preset: "none", intro: "none" },
    layout: "scroll",
    nav: false,
    sections: sectionKeys.map((key) => ({ key, variant: key === "hero" ? "ecard" : "shwet", enabled: key === "hero" })),
  };
}
