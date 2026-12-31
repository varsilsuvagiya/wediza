import type { KankotriStyle } from "../extension";
import { jannatbaghTraditional } from "./traditional";

export const jannatKankotri: KankotriStyle = {
  match: (c) => c.base === "jannatbagh" || c.sections.find((s) => s.key === "hero")?.variant === "jannatbagh",
  Traditional: jannatbaghTraditional,
};
