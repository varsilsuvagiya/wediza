import type { KankotriStyle } from "../extension";
import { kesarTraditional } from "./traditional";

export const kesarKankotri: KankotriStyle = {
  match: (c) => c.base === "kesar" || c.sections.find((s) => s.key === "hero")?.variant === "kesar",
  Traditional: kesarTraditional,
};
