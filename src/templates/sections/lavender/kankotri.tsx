import type { KankotriStyle } from "../extension";

/** Lavender Dreams Kankotri style (placeholder). */
export const lavenderKankotri: KankotriStyle = {
  match: (c) => c.base === "lavender" || c.sections.find((s) => s.key === "hero")?.variant === "lavender",
  nameClass: "k-display",
};
