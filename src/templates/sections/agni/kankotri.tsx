import type { KankotriStyle } from "../extension";
import { agniTraditional } from "./traditional";

export const agniKankotri: KankotriStyle = {
  match: (c) => c.base === "agni" || c.sections.find((s) => s.key === "hero")?.variant === "agni",
  Traditional: agniTraditional,
};
