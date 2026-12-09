import type { CSSProperties } from "react";
import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Vrindavan skin of the traditional kankotri: every page is the cream Pichwai paper inside the cover card's painted border
 * (gold leaf vine, red lotus buds, rosettes), with scenes cut from the website's own paintings: Ganesh and Krishna with the
 * cow on the cover, the Shiva drawing and hanging garlands on the invitation, flowering vines and the cupola with Nandi on
 * the functions, garlands and the cow with her calf on the family lists, the cupola, cow and tree on the free pages.
 * Crops are boxes in source pixels of the 720 × 1279 paintings; sizes on the page are reference px (1/559 of the width).
 */

const ART = "/templates/vrindavan";
const u = (n: number) => `calc(${n} * var(--k-u))`;
/** Inner edge of the painted border on the page (Frame: 14 px gap + 43.4 px ring). */
const IN = 57.4;
const W = 559;

type CropBox = [x: number, y: number, w: number, h: number];

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
/** How a crop's edges melt into the page: all round (a figure), the inner sides (a corner piece), or the top (a ground scene). */
type Edge = "round" | "corner" | "cornerR" | "top";
const MASKS: Record<Edge, string> = {
  round: "radial-gradient(closest-side, #000 74%, transparent 100%)",
  /** A piece painted against the left border: fades to the right and downwards. */
  corner: "linear-gradient(to right, #000 72%, transparent), linear-gradient(to bottom, #000 78%, transparent)",
  /** A piece painted against the right border. */
  cornerR: "linear-gradient(to left, #000 72%, transparent), linear-gradient(to bottom, #000 78%, transparent)",
  top: "linear-gradient(to bottom, transparent 0, #000 26%)",
};

/**
 * A window onto a painting, `width` reference px wide. `darken` blending lets the page's own paper show through the
 * painting's (slightly lighter) paper, so only the drawing itself appears; the mask softens the crop's edges.
 */
function Crop({ src, box, width, style, edge, flip }: { src: string; box: CropBox; width: number; style: CSSProperties; edge: Edge; flip?: boolean }) {
  const [x, y, w, h] = box;
  const mask = MASKS[edge];
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        width: u(width),
        aspectRatio: `${w} / ${h}`,
        overflow: "hidden",
        mixBlendMode: "darken",
        WebkitMaskImage: mask,
        maskImage: mask,
        WebkitMaskComposite: edge.startsWith("corner") ? "source-in" : undefined,
        maskComposite: edge.startsWith("corner") ? "intersect" : undefined,
        transform: flip ? "scaleX(-1)" : undefined,
        ...style,
      }}
    >
      <img src={`${ART}/${src}`} alt="" style={{ position: "absolute", maxWidth: "none", width: `${(720 / w) * 100}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }} />
    </div>
  );
}

const KRISHNA: CropBox = [170, 476, 395, 364];
const SHIVA: CropBox = [258, 148, 200, 170];
const LOTUS: CropBox = [316, 1028, 90, 44];
const GARLAND: CropBox = [48, 50, 205, 372];
/** The flowering vine on the right of card-arrival, clear of the painted "शुभ आगमन" title. */
const VINE: CropBox = [505, 0, 195, 468];
const ARRIVAL: CropBox = [28, 878, 664, 284];
const COWS: CropBox = [48, 960, 624, 242];
const POEM: CropBox = [58, 926, 608, 304];

/** Bottom scenes span the border's inner width; their height follows. */
const scene = (box: CropBox) => ((W - 2 * IN) * box[3]) / box[2];

function Garlands({ width }: { width: number }) {
  return (
    <>
      <Crop src="card-family.webp" box={GARLAND} width={width} style={{ left: u(IN), top: u(IN) }} edge="corner" />
      <Crop src="card-family.webp" box={GARLAND} width={width} style={{ right: u(IN), top: u(IN) }} edge="corner" flip />
    </>
  );
}

function BottomScene({ src, box }: { src: string; box: CropBox }) {
  return <Crop src={src} box={box} width={W - 2 * IN} style={{ left: u(IN), bottom: u(IN) }} edge="top" />;
}

/**
 * The page: cream paper inside the cover card's painted border, pre-rendered once from the booklet's Frame (kankotri.tsx)
 * at A4 size. As live SVG patterns the border made every page several megabytes in the PDF; as one image it is shared.
 */
function Paper() {
  return <img src={`${ART}/kankotri-frame.jpg`} alt="" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />;
}

function Art({ kind }: { kind: TraditionalPageKind; index: number }) {
  return (
    <>
      <Paper />
      {kind === "cover" && (
        <>
          <Crop src="card-cover.webp" box={KRISHNA} width={318} style={{ left: "50%", marginLeft: u(-159), bottom: u(IN + 6) }} edge="round" />
        </>
      )}
      {kind === "invitation" && (
        <>
          <Garlands width={78} />
          <Crop src="card-invite.webp" box={SHIVA} width={88} style={{ left: "50%", marginLeft: u(-44), top: u(64) }} edge="round" />
          <Crop src="card-invite.webp" box={LOTUS} width={64} style={{ left: "50%", marginLeft: u(-32), bottom: u(IN + 8) }} edge="round" />
        </>
      )}
      {kind === "events" && (
        <>
          <Crop src="card-arrival.webp" box={VINE} width={78} style={{ right: u(IN), top: u(IN) }} edge="cornerR" />
          <Crop src="card-arrival.webp" box={VINE} width={78} style={{ left: u(IN), top: u(IN) }} edge="cornerR" flip />
          <BottomScene src="card-arrival.webp" box={ARRIVAL} />
        </>
      )}
      {kind === "family" && (
        <>
          <Garlands width={70} />
          <BottomScene src="card-family.webp" box={COWS} />
        </>
      )}
      {kind === "page" && (
        <>
          <Garlands width={70} />
          <BottomScene src="card-poem.webp" box={POEM} />
        </>
      )}
    </>
  );
}

function windowFor(kind: TraditionalPageKind) {
  const side = { left: IN + 16, right: IN + 16 };
  switch (kind) {
    case "cover":
      return { top: 82, bottom: IN + 6 + (318 * KRISHNA[3]) / KRISHNA[2] + 4, ...side };
    case "invitation":
      return { top: 142, bottom: IN + 46, ...side };
    case "events":
      return { top: IN + 14, bottom: IN + scene(ARRIVAL) * 0.78, ...side };
    case "family":
      return { top: IN + 12, bottom: IN + scene(COWS) * 0.8, ...side };
    default:
      return { top: IN + 40, bottom: IN + scene(POEM) * 0.8, ...side };
  }
}

function Monogram({ a, b }: { a: string; b: string }) {
  return (
    <p style={{ margin: 0, fontFamily: '"Great Vibes", var(--w-font-script)', color: "#a67c24", fontSize: "3.4em", lineHeight: 1, textShadow: "0 0.02em 0 #7a5410" }}>
      {a}
      <span style={{ fontSize: "0.42em", margin: "0 0.2em", verticalAlign: "middle", color: "#b2272b" }}>❀</span>
      {b}
    </p>
  );
}

const LATIN_TITLE = "var(--w-font-display)";

export const vrindavanTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#7a1f1f",
    text: "#2f4a22",
    name: "#b2272b",
    label: "#e7c57c",
    labelInk: "#6b1616",
    rule: "#a67c24",
    fontTitle: locale === "hi" ? `var(--wf-yatra), ${LATIN_TITLE}` : LATIN_TITLE,
    fontText: "var(--w-font-body)",
    fontName: locale === "en" ? "var(--w-font-script)" : LATIN_TITLE,
  }),
  Art,
  window: windowFor,
  base: 13,
  Monogram,
};
