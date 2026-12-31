import { rangoliTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const rangoliKankotri: KankotriStyle = {
  match: (c) => c.base === "rangoli" || c.sections.find((s) => s.key === "hero")?.variant === "rangoli",
  Traditional: rangoliTraditional,
};
