import type { KankotriStyle } from "../extension";
import { bellissimoTraditional } from "./traditional";

export const bellissimoKankotri: KankotriStyle = {
  match: (c) => c.base === "bellissimo" || c.sections.find((s) => s.key === "hero")?.variant === "bellissimo",
  Traditional: bellissimoTraditional,
};
