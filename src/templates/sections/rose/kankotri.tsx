import type { KankotriStyle } from "../extension";

/** Rose Garden Kankotri style (placeholder). */
export const roseKankotri: KankotriStyle = {
  match: (c) => c.base === "rose" || c.sections.find((s) => s.key === "hero")?.variant === "rose",
  nameClass: "k-display",
};
