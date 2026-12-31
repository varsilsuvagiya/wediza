import { meenakariTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const meenakariKankotri: KankotriStyle = {
  match: (c) => c.base === "meenakari" || c.sections.find((s) => s.key === "hero")?.variant === "meenakari",
  Traditional: meenakariTraditional,
};
