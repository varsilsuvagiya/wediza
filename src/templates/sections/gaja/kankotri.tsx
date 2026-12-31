import type { KankotriStyle } from "../extension";
import { gajaTraditional } from "./traditional";

export const gajaKankotri: KankotriStyle = {
  match: (c) => c.base === "gaja" || c.sections.find((s) => s.key === "hero")?.variant === "gaja",
  Traditional: gajaTraditional,
};
