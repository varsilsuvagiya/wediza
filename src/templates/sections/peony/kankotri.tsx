import type { KankotriStyle } from "../extension";

/** Blush Bloom Kankotri style (placeholder). */
export const peonyKankotri: KankotriStyle = {
  match: (c) => c.base === "peony" || c.sections.find((s) => s.key === "hero")?.variant === "peony",
  nameClass: "k-display",
};
