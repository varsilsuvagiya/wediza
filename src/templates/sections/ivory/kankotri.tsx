import { ivoryTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const ivoryKankotri: KankotriStyle = {
  match: (c) => c.base === "ivory" || c.sections.find((s) => s.key === "hero")?.variant === "ivory",
  Traditional: ivoryTraditional,
};
