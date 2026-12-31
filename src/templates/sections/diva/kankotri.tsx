import { divaTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const divaKankotri: KankotriStyle = {
  match: (c) => c.base === "diva" || c.sections.find((s) => s.key === "hero")?.variant === "diva",
  Traditional: divaTraditional,
};
