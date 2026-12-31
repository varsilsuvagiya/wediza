import type { KankotriStyle } from "../extension";
import { safedrannTraditional } from "./traditional";

export const safedrannKankotri: KankotriStyle = {
  match: (c) => c.base === "safedrann" || c.sections.find((s) => s.key === "hero")?.variant === "safedrann",
  Traditional: safedrannTraditional,
};
