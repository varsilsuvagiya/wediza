import type { KankotriStyle } from "../extension";
import { kankavatiTraditional } from "./traditional";

export const kankavatiKankotri: KankotriStyle = {
  match: (c) => c.base === "kankavati" || c.sections.find((s) => s.key === "hero")?.variant === "kankavati",
  Traditional: kankavatiTraditional,
};
