import { kamalTraditional } from "./traditional";
import type { KankotriStyle } from "../extension";

export const kamalKankotri: KankotriStyle = {
  match: (c) => c.base === "kamal" || c.sections.find((s) => s.key === "hero")?.variant === "kamal",
  Traditional: kamalTraditional,
};
