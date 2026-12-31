import type { ResolvedConfig } from "../engine/types";
import type { KankotriStyle } from "../sections/extension";
import { emeraldTraditional } from "../sections/emerald/traditional";

/**
 * Emerald Mahal style for the printed Kankotri: emerald bands top and bottom with a gold lattice,
 * an ivory page inside a gold pointed-arch frame, inlay-flower markers on the programme and the
 * QR code under an arch. Vector throughout. Used only for Emerald designs.
 */
export function isEmerald(config: ResolvedConfig): boolean {
  return (
    config.base === "emerald" ||
    config.sections.find((s) => s.key === "hero")?.variant === "emerald"
  );
}

export const emeraldKankotri: KankotriStyle = {
  match: isEmerald,
  Traditional: emeraldTraditional,
};
