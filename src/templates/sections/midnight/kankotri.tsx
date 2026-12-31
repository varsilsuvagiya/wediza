import { midnightTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const midnightKankotri: KankotriStyle = {
  match: (c) => c.base === "midnight" || c.sections.find((s) => s.key === "hero")?.variant === "midnight",
  Traditional: midnightTraditional,
};
