import type { KankotriStyle } from "../extension";
import { dakshinTraditional } from "./traditional";

export const dakshinKankotri: KankotriStyle = {
  match: (c) => c.base === "dakshin" || c.sections.find((s) => s.key === "hero")?.variant === "dakshin",
  Traditional: dakshinTraditional,
};
