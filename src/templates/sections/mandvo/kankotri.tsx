import { mandvoTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const mandvoKankotri: KankotriStyle = {
  match: (c) => c.base === "mandvo" || c.sections.find((s) => s.key === "hero")?.variant === "mandvo",
  Traditional: mandvoTraditional,
};
