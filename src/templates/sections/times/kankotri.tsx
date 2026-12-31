import { timesTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const timesKankotri: KankotriStyle = {
  match: (c) => c.base === "times" || c.sections.find((s) => s.key === "hero")?.variant === "times",
  Traditional: timesTraditional,
};
