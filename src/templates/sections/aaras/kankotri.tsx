import { aarasTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const aarasKankotri: KankotriStyle = {
  match: (c) => c.base === "aaras" || c.sections.find((s) => s.key === "hero")?.variant === "aaras",
  Traditional: aarasTraditional,
};
