import type { KankotriStyle } from "../extension";
import { ayodhyaTraditional } from "./traditional";

export const ayodhyaKankotri: KankotriStyle = {
  match: (c) => c.base === "ayodhya" || c.sections.find((s) => s.key === "hero")?.variant === "ayodhya",
  Traditional: ayodhyaTraditional,
};
