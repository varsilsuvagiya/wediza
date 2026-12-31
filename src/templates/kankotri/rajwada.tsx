import { rajwadaTraditional } from "../sections/rajwada/traditional";
import type { KankotriStyle } from "../sections/extension";

export const rajwadaKankotri: KankotriStyle = {
  Traditional: rajwadaTraditional,
  match: (c) => c.base === "rajwada",
};
