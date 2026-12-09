import type { CSSProperties, ReactNode } from "react";
import type { Box, TraditionalPageKind, TraditionalSkin, TraditionalTokens } from "./skin";
import type { SiteLocale } from "../../engine/types";

/**
 * Builder for "painted card" skins, the look of a printed Gujarati kankotri: a full-bleed scene on every page (a different
 * one per page kind), a tall panel standing in it that holds the text (its outline is the template's own shape: Mughal arch,
 * round window, glasshouse bay ...), optional art in front of the panel (a couple, foliage) and in its crown. Each template
 * supplies its scenes, shape, colours and art; the builder places them and derives the text window from the panel.
 * Sizes are reference px (1/559 of the page width; A4 is 559 × 791).
 */

export const u = (n: number) => `calc(${n} * var(--k-u))`;

/** A painted or photographed scene (`src`), or a CSS background (`background`: paper, velvet, night sky ...). */
export type Scene = { src?: string; background?: string; position?: string; filter?: string };

export type PanelStyle = {
  /** Outline in a 100 × 140 box, stretched to the panel (strokes keep their width). */
  path: string;
  /** Panel fill: two stops of a soft radial gradient (centre, edge). */
  fill: [string, string];
  /** Outer border: gradient stops (a metallic foil reads best) and width in px. */
  border: string[];
  borderWidth?: number;
  /** Inner keylines: [colour, width, dash?] each, drawn at increasing insets. */
  keylines?: [string, number, string?][];
  /** Panel shadow colour. */
  shadow?: string;
  opacity?: number;
};

export type SceneSkinSpec = {
  id: string;
  scene: (kind: TraditionalPageKind, index: number) => Scene;
  /** Optional wash over the scene (e.g. a tint that ties a photo to the palette). */
  wash?: string;
  panel: (kind: TraditionalPageKind, index: number) => Box;
  panelStyle: PanelStyle;
  /** Art in front of the panel and anywhere else on the page (absolutely positioned by the caller). */
  front?: (kind: TraditionalPageKind, index: number) => ReactNode;
  /** Text window inside the panel: px in from the panel's sides, below its top, above its bottom (or from the page bottom). */
  inset: (kind: TraditionalPageKind, index: number) => { top: number; side: number; bottom: number; fromPageBottom?: number };
  tokens: TraditionalTokens | ((locale: SiteLocale) => TraditionalTokens);
  base?: number;
  Ornament?: TraditionalSkin["Ornament"];
  Monogram?: TraditionalSkin["Monogram"];
};

function Panel({ id, b, s }: { id: string; b: Box; s: PanelStyle }) {
  const k = s.keylines ?? [];
  return (
    <div aria-hidden style={{ position: "absolute", top: u(b.top), left: u(b.left), right: u(b.right), bottom: u(b.bottom), filter: `drop-shadow(0 ${u(6)} ${u(12)} ${s.shadow ?? "rgb(0 0 0 / 0.35)"})`, opacity: s.opacity ?? 1 }}>
      <svg viewBox="0 0 100 140" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
        <defs>
          <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="1">
            {s.border.map((c, i) => (
              <stop key={i} offset={s.border.length > 1 ? i / (s.border.length - 1) : 0} stopColor={c} />
            ))}
          </linearGradient>
          <radialGradient id={`${id}-f`} cx="0.5" cy="0.35" r="0.85">
            <stop offset="0" stopColor={s.fill[0]} />
            <stop offset="1" stopColor={s.fill[1]} />
          </radialGradient>
        </defs>
        <path d={s.path} fill={`url(#${id}-f)`} stroke={`url(#${id}-b)`} strokeWidth={s.borderWidth ?? 5} vectorEffect="non-scaling-stroke" />
        {k.map(([c, w, dash], i) => {
          const d = 3.2 + i * 1.4;
          const sx = (100 - 2 * d) / 100;
          const sy = (140 - 1.32 * d) / 140;
          return <path key={i} d={s.path} transform={`translate(${d} ${d * 1.32}) scale(${sx} ${sy})`} fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash} vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
    </div>
  );
}

export function sceneSkin(spec: SceneSkinSpec): TraditionalSkin {
  const Art = ({ kind, index }: { kind: TraditionalPageKind; index: number }) => {
    const sc = spec.scene(kind, index);
    const img: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: sc.position ?? "50% 50%", filter: sc.filter };
    return (
      <>
        {sc.background && <div aria-hidden style={{ position: "absolute", inset: 0, background: sc.background }} />}
        {/* eslint-disable-next-line @next/next/no-img-element -- printed by Chromium */}
        {sc.src && <img src={sc.src} alt="" aria-hidden style={img} />}
        {spec.wash && <div aria-hidden style={{ position: "absolute", inset: 0, background: spec.wash }} />}
        <Panel id={`ks-${spec.id}`} b={spec.panel(kind, index)} s={spec.panelStyle} />
        {spec.front?.(kind, index)}
      </>
    );
  };
  const window = (kind: TraditionalPageKind, index: number): Box => {
    const p = spec.panel(kind, index);
    const i = spec.inset(kind, index);
    return { top: p.top + i.top, left: p.left + i.side, right: p.right + i.side, bottom: i.fromPageBottom ?? p.bottom + i.bottom };
  };
  return { tokens: spec.tokens, Art, window, base: spec.base ?? 13, Ornament: spec.Ornament, Monogram: spec.Monogram };
}

/** An absolutely placed decorative image. */
export function Pic({ src, style }: { src: string; style: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
  return <img src={src} alt="" aria-hidden style={{ position: "absolute", display: "block", height: "auto", maxWidth: "none", ...style }} />;
}

/** A centred rule: two fading lines in `color` around a small mark. */
export function RuleOrnament({ color, mark, width = "56%" }: { color: string; mark?: ReactNode; width?: string }) {
  const line = (dir: number): CSSProperties => ({ flex: 1, height: u(1.2), background: `linear-gradient(${dir}deg, transparent, ${color})` });
  return (
    <div aria-hidden style={{ display: "flex", alignItems: "center", gap: u(7), width }}>
      <i style={line(90)} />
      {mark ?? <span style={{ width: u(5), height: u(5), background: color, transform: "rotate(45deg)" }} />}
      <i style={line(270)} />
    </div>
  );
}

/** A spray placed at a page corner, growing inward: `corner` picks the corner, `w` its width, `rot` a tilt, `flip` mirrors it. */
export type Spray = { src: string; corner: "tl" | "tr" | "bl" | "br"; w: number; x?: number; y?: number; rot?: number; flip?: boolean; z?: number };

export function Sprays({ items, shadow = "rgb(0 0 0 / 0.25)" }: { items: Spray[]; shadow?: string }) {
  return (
    <>
      {items.map((s, i) => {
        const top = s.corner[0] === "t";
        const left = s.corner[1] === "l";
        const pos: CSSProperties = {
          [top ? "top" : "bottom"]: u(s.y ?? 0),
          [left ? "left" : "right"]: u(s.x ?? 0),
          width: u(s.w),
          transform: `${s.flip ? "scaleX(-1) " : ""}rotate(${s.rot ?? 0}deg)`,
          transformOrigin: "center",
          filter: `drop-shadow(0 ${u(3)} ${u(4)} ${shadow})`,
          zIndex: s.z,
        };
        return <Pic key={i} src={s.src} style={pos} />;
      })}
    </>
  );
}

/**
 * Band layout for paintings whose figures stand in the middle: the painting fills the page and the panel stands in its
 * lower part, so the painting's head (figures, sky, architecture) stays in view above the text, as on a printed card with
 * a painted header. `top` is where the panel starts on the cover and on the other pages.
 */
export function bandPanel(cover: number, inner: number, side = 40, bottom = 30) {
  return (kind: "cover" | "invitation" | "events" | "family" | "page") => ({ top: kind === "cover" ? cover : inner, left: side, right: side, bottom });
}
