import type { KankotriStyle } from "../extension";

/** Velvet Maharaja Kankotri style (placeholder: only switches names to the display font). */
export const velvetKankotri: KankotriStyle = {
  match: (c) => c.base === "velvet" || c.sections.find((s) => s.key === "hero")?.variant === "velvet",
  nameClass: "k-display",
};
