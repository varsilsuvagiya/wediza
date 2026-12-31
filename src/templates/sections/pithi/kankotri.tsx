import type { KankotriStyle } from "../extension";
import { pithiTraditional } from "./traditional";

export const pithiKankotri: KankotriStyle = {
  match: (c) => c.base === "pithi" || c.sections.find((s) => s.key === "hero")?.variant === "pithi",
  Traditional: pithiTraditional,
};
