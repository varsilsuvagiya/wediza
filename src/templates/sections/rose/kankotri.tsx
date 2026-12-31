import { roseTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const roseKankotri: KankotriStyle = {
  match: (c) =>
    c.base === "rose" ||
    c.sections.find((s) => s.key === "hero")?.variant === "rose",
  Traditional: roseTraditional,
};
