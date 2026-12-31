import type { KankotriStyle } from "../extension";
import { mameruTraditional } from "./traditional";

export const mameruKankotri: KankotriStyle = {
  match: (c) => c.base === "mameru" || c.sections.find((s) => s.key === "hero")?.variant === "mameru",
  Traditional: mameruTraditional,
};
