import type { CSSProperties, ReactNode } from "react";
import { kankotriSizes, type KankotriSize } from "./strings";

/** Width of the virtual page in CSS px: the width of a phone-sized website view, which is what the templates' CSS is written for. */
export const K_VIRTUAL_W = 559;

/** Height in CSS px of the virtual page for a card size (A5 is 559 x 794). */
export const kVirtualH = (size: KankotriSize) => (K_VIRTUAL_W * kankotriSizes[size].h) / kankotriSizes[size].w;

/**
 * One print page drawn on a 559 px wide virtual canvas and scaled to the real page (A5, A4 or card), so the
 * website's own CSS values (px) can be used unchanged inside `children`. The page clips anything that overflows.
 * Use it for every page returned from a template's `Pages`.
 */
export function KFit({ size, children, style }: { size: KankotriSize; children: ReactNode; style?: CSSProperties }) {
  const { w } = kankotriSizes[size];
  const scale = (w * (96 / 25.4)) / K_VIRTUAL_W;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: K_VIRTUAL_W,
          height: kVirtualH(size),
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
          overflow: "hidden",
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
}
