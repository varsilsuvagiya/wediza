import type { KankotriStyle } from "../extension";
import { sheeshmahalTraditional } from "./traditional";

export const sheeshmahalKankotri: KankotriStyle = {
  match: (c) => c.base === "sheeshmahal" || c.sections.find((s) => s.key === "hero")?.variant === "sheeshmahal",
  Traditional: sheeshmahalTraditional,
};
