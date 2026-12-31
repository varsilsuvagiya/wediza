import type { KankotriStyle } from "../extension";
import { garbaTraditional } from "./traditional";

export const garbaKankotri: KankotriStyle = {
  match: (c) => c.base === "garba" || c.sections.find((s) => s.key === "hero")?.variant === "garba",
  Traditional: garbaTraditional,
};
