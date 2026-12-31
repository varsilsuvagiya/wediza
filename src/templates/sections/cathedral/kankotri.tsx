import type { KankotriStyle } from "../extension";
import { cathedralTraditional } from "./traditional";

export const cathedralKankotri: KankotriStyle = {
  match: (c) => c.base === "cathedral" || c.sections.find((s) => s.key === "hero")?.variant === "cathedral",
  Traditional: cathedralTraditional,
};
