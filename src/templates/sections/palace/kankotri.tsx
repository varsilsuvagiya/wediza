import { palaceTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const palaceKankotri: KankotriStyle = {
  Traditional: palaceTraditional,
  match: (c) => c.base === "palace" || c.sections.find((s) => s.key === "hero")?.variant === "palace",
};
