import type { KankotriStyle } from "../extension";
import { haveliTraditional } from "./traditional";

export const haveliKankotri: KankotriStyle = {
  match: (c) => c.base === "haveli" || c.sections.find((s) => s.key === "hero")?.variant === "haveli",
  Traditional: haveliTraditional,
};
