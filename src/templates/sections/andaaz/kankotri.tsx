import type { KankotriStyle } from "../extension";
import { andaazTraditional } from "./traditional";

export const andaazKankotri: KankotriStyle = {
  match: (c) => c.base === "andaaz" || c.sections.find((s) => s.key === "hero")?.variant === "andaaz",
  Traditional: andaazTraditional,
};
