import { gharcholuTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const gharcholuKankotri: KankotriStyle = {
  match: (c) => c.base === "gharcholu" || c.sections.find((s) => s.key === "hero")?.variant === "gharcholu",
  Traditional: gharcholuTraditional,
};
