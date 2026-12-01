import type { KankotriStyle } from "../extension";

/** Garden Romance Kankotri style (placeholder). */
export const glasshouseKankotri: KankotriStyle = {
  match: (c) => c.base === "glasshouse" || c.sections.find((s) => s.key === "hero")?.variant === "glasshouse",
  nameClass: "k-display",
};
