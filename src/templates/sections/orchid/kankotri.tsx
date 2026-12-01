import type { KankotriStyle } from "../extension";

/** Orchid Elegance Kankotri style (placeholder). */
export const orchidKankotri: KankotriStyle = {
  match: (c) => c.base === "orchid" || c.sections.find((s) => s.key === "hero")?.variant === "orchid",
  nameClass: "k-display",
};
