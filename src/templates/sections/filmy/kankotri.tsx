import type { KankotriStyle } from "../extension";
import { filmyTraditional } from "./traditional";

export const filmyKankotri: KankotriStyle = {
  match: (c) => c.base === "filmy" || c.sections.find((s) => s.key === "hero")?.variant === "filmy",
  Traditional: filmyTraditional,
};
