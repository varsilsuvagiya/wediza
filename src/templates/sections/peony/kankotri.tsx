import { peonyTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const peonyKankotri: KankotriStyle = {
  match: (c) =>
    c.base === "peony" ||
    c.sections.find((s) => s.key === "hero")?.variant === "peony",
  Traditional: peonyTraditional,
};
