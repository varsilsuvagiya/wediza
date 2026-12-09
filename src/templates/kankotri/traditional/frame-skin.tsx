import type { ComponentType } from "react";
import type { Box, TraditionalPageKind, TraditionalSkin } from "./skin";

/**
 * A traditional skin made from a template's own kankotri page frame (the paper, border and ornaments its printed card already
 * uses) and its theme colours, which the print route exposes as `--w-*` variables. Templates with painted artwork supply their
 * own skin instead; the rest print the same structure in their frame, palette and fonts.
 */
type FrameLike = ComponentType<{ page: number }>;

export type FrameSkinOptions = {
  /** Title ink when the accent colour is too faint to read as one. */
  title?: string;
  name?: string;
  window?: Box;
  base?: number;
};

const DEFAULT_WINDOW: Box = { top: 92, bottom: 72, left: 66, right: 66 };

export function frameSkin(Frame: FrameLike, o: FrameSkinOptions = {}): TraditionalSkin {
  const Art = ({ kind }: { kind: TraditionalPageKind; index: number }) => <Frame page={kind === "cover" ? 0 : 1} />;
  return {
    tokens: () => ({
      title: o.title ?? "var(--w-accent)",
      text: "var(--w-text)",
      name: o.name ?? "var(--w-accent)",
      label: "var(--w-accent)",
      labelInk: "var(--w-bg)",
      rule: "var(--w-line)",
      fontTitle: "var(--w-font-display)",
      fontText: "var(--w-font-body)",
      fontName: "var(--w-font-display)",
    }),
    Art,
    window: () => o.window ?? DEFAULT_WINDOW,
    base: o.base ?? 12.5,
  };
}
