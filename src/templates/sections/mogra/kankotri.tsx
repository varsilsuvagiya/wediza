import type { KankotriStyle } from "../extension";
import { mograTraditional } from "./traditional";

export const mograKankotri: KankotriStyle = {
  match: (c) => c.base === "mogra" || c.sections.find((s) => s.key === "hero")?.variant === "mogra",
  Traditional: mograTraditional,
};
