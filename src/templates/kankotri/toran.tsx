import { toranTraditional } from "../sections/toran/traditional";
import type { KankotriStyle } from "../sections/extension";

export const toranKankotri: KankotriStyle = {
  Traditional: toranTraditional,
  match: (c) => c.base === "toran" || c.sections.find((s) => s.key === "hero")?.variant === "toran",
};
