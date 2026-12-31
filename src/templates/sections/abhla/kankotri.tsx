import { abhlaTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const abhlaKankotri: KankotriStyle = {
  match: (c) => c.base === "abhla" || c.sections.find((s) => s.key === "hero")?.variant === "abhla",
  Traditional: abhlaTraditional,
};
