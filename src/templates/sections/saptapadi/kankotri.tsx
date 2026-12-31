import { saptapadiTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const saptapadiKankotri: KankotriStyle = {
  match: (c) => c.base === "saptapadi" || c.sections.find((s) => s.key === "hero")?.variant === "saptapadi",
  Traditional: saptapadiTraditional,
};
