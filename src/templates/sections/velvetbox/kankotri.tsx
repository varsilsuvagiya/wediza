import type { KankotriStyle } from "../extension";
import { velvetboxTraditional } from "./traditional";

export const velvetboxKankotri: KankotriStyle = {
  match: (c) => c.base === "velvetbox" || c.sections.find((s) => s.key === "hero")?.variant === "velvetbox",
  Traditional: velvetboxTraditional,
};
