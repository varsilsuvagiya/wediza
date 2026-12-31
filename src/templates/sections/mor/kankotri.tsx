import { morTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const morKankotri: KankotriStyle = {
  match: (c) => c.base === "mor" || c.sections.find((s) => s.key === "hero")?.variant === "mor",
  Traditional: morTraditional,
};
