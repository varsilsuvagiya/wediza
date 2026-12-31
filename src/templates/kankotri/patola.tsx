import { patolaTraditional } from "../sections/patola/traditional";
import type { ResolvedConfig } from "../engine/types";
import type { KankotriStyle } from "../sections/extension";

/**
 * Patola style for the printed Kankotri: border bands top and bottom (vector, so they stay sharp
 * at any print size), a diamond medallion for the invocation, function motifs beside each
 * programme row and the QR code set in a diamond. Used only when the design is Patola.
 */
export function isPatola(config: ResolvedConfig): boolean {
  return (
    config.base === "patola" ||
    config.sections.find((s) => s.key === "hero")?.variant === "patola"
  );
}

export const patolaKankotri: KankotriStyle = {
  match: (c) => isPatola(c),
  Traditional: patolaTraditional,
};
