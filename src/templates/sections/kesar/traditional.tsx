import type { CSSProperties } from "react";
import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";
import { ART } from "./art";

/**
 * Kesar skin of the traditional kankotri, built like a painted Gujarati card: every page is one of the website's painted
 * wedding stages (varmala hearts and chandeliers, the sapthapadi mandap, the marigold haldi stage, the temple of the gavdev
 * with its rangoli, the night sangeet), and the text sits in a tall ivory Mughal arch with a gold double border standing on
 * that stage. the website's illustrated couples stand in front of the arch on the cover
 * (varmala) and the invitation (sapthapadi). Sizes are reference px (1/559 of the page width; an A4 page is 559 × 791).
 */

const u = (n: number) => `calc(${n} * var(--k-u))`;
const ROSE_DEEP = "#931f36";
const ROSE = "#c22a4a";
const INK = "#3c2414";
const GOLD = "#c08a3e";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */

/** Painted stage per page kind; the events pages alternate between the haldi and sangeet stages. */
function sceneFor(kind: TraditionalPageKind, index: number) {
  switch (kind) {
    case "cover":
      return "bg-varmala";
    case "invitation":
      return "bg-sapthapadi";
    case "events":
      return index % 2 ? "bg-sangeet" : "bg-haldi";
    case "family":
      return "bg-gavdev";
    default:
      return index % 2 ? "bg-haldi" : "bg-sangeet";
  }
}

/** The arch panel's box on each page (reference px from the page edges). */
type Panel = { top: number; left: number; right: number; bottom: number };
function panelFor(kind: TraditionalPageKind): Panel {
  switch (kind) {
    case "cover":
      return { top: 40, left: 58, right: 58, bottom: 130 };
    case "invitation":
      return { top: 34, left: 52, right: 52, bottom: 104 };
    default:
      return { top: 34, left: 52, right: 52, bottom: 84 };
  }
}

/** Mughal ogee arch with a cusped crown, in a 100 × 140 box (stretched to the panel; strokes keep their width). */
const ARCH =
  "M0 140V34C0 24 10 19 20 17C26 16 30 13 33 9C36 12 40 12 42 9C44 5 47 3 50 0C53 3 56 5 58 9C60 12 64 12 67 9C70 13 74 16 80 17C90 19 100 24 100 34V140Z";

function ArchPanel({ p }: { p: Panel }) {
  return (
    <div aria-hidden style={{ position: "absolute", top: u(p.top), left: u(p.left), right: u(p.right), bottom: u(p.bottom), filter: `drop-shadow(0 ${u(6)} ${u(10)} rgb(40 10 10 / 0.35))` }}>
      <svg viewBox="0 0 100 140" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
        <defs>
          <linearGradient id="kz-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f6dc93" />
            <stop offset="0.45" stopColor="#b9862f" />
            <stop offset="0.7" stopColor="#f3d98c" />
            <stop offset="1" stopColor="#a8741f" />
          </linearGradient>
          <radialGradient id="kz-ivory" cx="0.5" cy="0.35" r="0.8">
            <stop offset="0" stopColor="#fffaf0" />
            <stop offset="1" stopColor="#f6ead3" />
          </radialGradient>
        </defs>
        <path d={ARCH} fill="url(#kz-ivory)" stroke="url(#kz-gold)" strokeWidth="5" vectorEffect="non-scaling-stroke" />
        <path d={ARCH} transform="translate(3.2 4.2) scale(0.936 0.94)" fill="none" stroke={GOLD} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        <path d={ARCH} transform="translate(4.4 5.8) scale(0.912 0.917)" fill="none" stroke={ROSE_DEEP} strokeWidth="0.6" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" opacity="0.55" />
      </svg>
    </div>
  );
}

function Img({ src, style }: { src: string; style: CSSProperties }) {
  return <img src={`${ART}/${src}`} alt="" aria-hidden style={{ position: "absolute", display: "block", height: "auto", maxWidth: "none", ...style }} />;
}

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  const p = panelFor(kind);
  return (
    <>
      <img
        src={`${ART}/${sceneFor(kind, index)}.webp`}
        alt=""
        aria-hidden
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 62%" }}
      />
      <ArchPanel p={p} />
      {kind === "cover" && <Img src="couple-varmala.webp" style={{ left: "50%", bottom: u(4), width: u(196), marginLeft: u(-98), filter: `drop-shadow(0 ${u(4)} ${u(6)} rgb(0 0 0 / 0.35))` }} />}
      {kind === "invitation" && <Img src="couple-sapthapadi.webp" style={{ left: "50%", bottom: u(2), width: u(118), marginLeft: u(-59), filter: `drop-shadow(0 ${u(4)} ${u(6)} rgb(0 0 0 / 0.35))` }} />}
    </>
  );
}

function windowFor(kind: TraditionalPageKind) {
  const p = panelFor(kind);
  const side = { left: p.left + 22, right: p.right + 22 };
  switch (kind) {
    case "cover":
      // Above the couple, who stand in front of the lower part of the arch.
      return { top: p.top + 52, bottom: 4 + 196 * (660 / 440) - 22, ...side };
    case "invitation":
      return { top: p.top + 52, bottom: 2 + 118 * (659 / 440) - 4, ...side };
    case "events":
      return { top: p.top + 52, bottom: p.bottom + 26, ...side };
    default:
      return { top: p.top + 52, bottom: p.bottom + 26, ...side };
  }
}

/** Gold rule with a red lotus bud between two diamonds. */
function Ornament() {
  const line = (dir: number): CSSProperties => ({ flex: 1, height: u(1.2), background: `linear-gradient(${dir}deg, transparent, ${GOLD})` });
  const dot: CSSProperties = { width: u(4), height: u(4), background: GOLD, transform: "rotate(45deg)" };
  return (
    <div aria-hidden style={{ display: "flex", alignItems: "center", gap: u(6), width: "58%" }}>
      <i style={line(90)} />
      <span style={dot} />
      <svg viewBox="0 0 24 14" style={{ width: u(22), height: u(13) }}>
        <path d="M12 1C9 4 9 9 12 13C15 9 15 4 12 1Z" fill={ROSE} />
        <path d="M12 13C8 12 4 9 2 5C6 5 10 8 12 13ZM12 13C16 12 20 9 22 5C18 5 14 8 12 13Z" fill={GOLD} />
      </svg>
      <span style={dot} />
      <i style={line(270)} />
    </div>
  );
}

function Monogram({ a, b }: { a: string; b: string }) {
  return (
    <p style={{ margin: 0, fontFamily: '"Great Vibes", var(--wf-great-vibes), var(--w-font-script)', color: GOLD, fontSize: "3.4em", lineHeight: 1.05, textShadow: "0 0.02em 0 #6b4512" }}>
      {a}
      <span style={{ color: ROSE, fontSize: "0.42em", margin: "0 0.2em", verticalAlign: "middle" }}>❤</span>
      {b}
    </p>
  );
}

export const kesarTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: ROSE_DEEP,
    text: INK,
    name: ROSE,
    label: ROSE_DEEP,
    labelInk: "#fbe7c0",
    rule: GOLD,
    fontTitle: locale === "hi" ? "var(--wf-yatra), var(--w-font-display)" : "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: locale === "en" ? '"Great Vibes", var(--wf-great-vibes), var(--w-font-script)' : "var(--w-font-display)",
  }),
  Art,
  window: windowFor,
  base: 13,
  Ornament,
  Monogram,
};
