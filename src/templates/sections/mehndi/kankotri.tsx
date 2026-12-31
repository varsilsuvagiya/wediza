import type { KankotriStyle } from "../extension";
import { mehndiTraditional } from "./traditional";

export const mehndiKankotri: KankotriStyle = {
  match: (c) => c.base === "mehndi" || c.sections.find((s) => s.key === "hero")?.variant === "mehndi",
  Traditional: mehndiTraditional,
};
