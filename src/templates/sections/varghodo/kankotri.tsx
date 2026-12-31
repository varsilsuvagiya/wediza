import type { KankotriStyle } from "../extension";
import { varghodoTraditional } from "./traditional";

export const varghodoKankotri: KankotriStyle = {
  match: (c) => c.base === "varghodo" || c.sections.find((s) => s.key === "hero")?.variant === "varghodo",
  Traditional: varghodoTraditional,
};
