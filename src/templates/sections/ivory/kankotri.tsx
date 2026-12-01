import type { KankotriStyle } from "../extension";

/** Ivory Dynasty Kankotri style (placeholder: only switches names to the display font). */
export const ivoryKankotri: KankotriStyle = {
  match: (c) => c.base === "ivory" || c.sections.find((s) => s.key === "hero")?.variant === "ivory",
  nameClass: "k-display",
};
