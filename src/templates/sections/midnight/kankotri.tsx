import type { KankotriStyle } from "../extension";

/** Midnight Royale Kankotri style (placeholder: only switches names to the display font). */
export const midnightKankotri: KankotriStyle = {
  match: (c) => c.base === "midnight" || c.sections.find((s) => s.key === "hero")?.variant === "midnight",
  nameClass: "k-display",
};
