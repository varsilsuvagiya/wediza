import { velvetTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const velvetKankotri: KankotriStyle = {
  match: (c) => c.base === "velvet" || c.sections.find((s) => s.key === "hero")?.variant === "velvet",
  Traditional: velvetTraditional,
};
