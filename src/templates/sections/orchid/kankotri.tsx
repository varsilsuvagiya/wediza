import { orchidTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const orchidKankotri: KankotriStyle = {
  match: (c) =>
    c.base === "orchid" ||
    c.sections.find((s) => s.key === "hero")?.variant === "orchid",
  Traditional: orchidTraditional,
};
