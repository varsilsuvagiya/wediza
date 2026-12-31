import { vrindavanTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const vrindavanKankotri: KankotriStyle = {
  match: (c) => c.base === "vrindavan" || c.sections.find((s) => s.key === "hero")?.variant === "vrindavan",
  Traditional: vrindavanTraditional,
};
