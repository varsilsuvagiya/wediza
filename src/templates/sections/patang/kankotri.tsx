import type { KankotriStyle } from "../extension";
import { patangTraditional } from "./traditional";

export const patangKankotri: KankotriStyle = {
  match: (c) => c.base === "patang" || c.sections.find((s) => s.key === "hero")?.variant === "patang",
  Traditional: patangTraditional,
};
