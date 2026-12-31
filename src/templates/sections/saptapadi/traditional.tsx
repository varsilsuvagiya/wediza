import type { CSSProperties } from "react";
import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Saptapadi skin of the traditional kankotri: the night mandap. Garlanded gold pillars under the curtain and toran, a
 * scalloped ivory arch for the words, and before it the sacred fire in its kund with the seven rice mounds of the seven steps.
 */

const ART = "/templates/saptapadi";
const u = (n: number) => `calc(${n} * var(--k-u))`;

function Img({ f, style }: { f: string; style: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
  return <img src={`${f.startsWith("print/") ? "/kankotri/print/saptapadi/" + f.slice(6) : ART + "/" + f}.webp`} alt="" aria-hidden style={{ position: "absolute", display: "block", maxWidth: "none", ...style }} />;
}

/** Night sky, stage floor, curtain and pillars. `pillar`: their width. */
function Mandap({ pillar }: { pillar: number }) {
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `url("${ART}/stars.webp") 0 0 / ${u(180)} ${u(180)}, radial-gradient(ellipse 90% 45% at 50% 92%, #6d2430, transparent 70%), linear-gradient(#22081f, #3a0f2c 60%, #2a0816)` }} />
      <Img f="print/pillar" style={{ left: u(-6), top: u(44), width: u(pillar), height: u(720) }} />
      <Img f="print/pillar" style={{ right: u(-6), top: u(44), width: u(pillar), height: u(720), transform: "scaleX(-1)" }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: u(68), background: `url("${ART}/top.webp") 50% 0 / ${u(379)} ${u(68)} repeat-x` }} />
    </>
  );
}

/** The arch (840 × 1122) stretched a little to the box. */
function Arch({ side, top, bottom }: { side: number; top: number; bottom: number }) {
  return <Img f="print/arch" style={{ left: u(side), width: u(559 - 2 * side), top: u(top), height: u(791 - top - bottom), filter: `drop-shadow(0 ${u(6)} ${u(14)} rgb(0 0 0 / .5))` }} />;
}

/** The fire in its kund. */
function Fire({ w, bottom }: { w: number; bottom: number }) {
  const h = (w * 96) / 220;
  return (
    <>
      <div style={{ position: "absolute", left: u(279.5 - w), width: u(2 * w), bottom: u(bottom - w * 0.2), height: u(w * 1.6), background: "radial-gradient(closest-side, rgb(255 180 70 / .55), transparent)" }} />
      <Img f="flame" style={{ left: u(279.5 - w * 0.24), width: u(w * 0.48), bottom: u(bottom + h * 0.82) }} />
      <Img f="kund" style={{ left: u(279.5 - w / 2), width: u(w), bottom: u(bottom) }} />
    </>
  );
}

/** Rice mounds with their betel nuts, `n` on each side of the fire. */
function Heaps({ n, w, gap, bottom }: { n: number; w: number; gap: number; bottom: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <span key={i}>
          <Img f="heap" style={{ left: u(gap + i * (w + 3)), bottom: u(bottom), width: u(w) }} />
          <Img f="heap" style={{ right: u(gap + i * (w + 3)), bottom: u(bottom), width: u(w) }} />
        </span>
      ))}
    </>
  );
}

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  const floor: CSSProperties = { position: "absolute", left: 0, right: 0, bottom: 0, height: u(46), background: `url("${ART}/border-1170.webp") 50% 100% / ${u(179)} ${u(46)} repeat-x` };
  if (kind === "cover")
    return (
      <>
        <Mandap pillar={52} />
        <Arch side={50} top={62} bottom={128} />
        <div style={floor} />
        <Fire w={168} bottom={50} />
        <Heaps n={3} w={46} gap={42} bottom={46} />
      </>
    );
  const big = kind === "invitation" || (kind === "page" && index % 2 === 0);
  return (
    <>
      <Mandap pillar={40} />
      <Arch side={24} top={52} bottom={big ? 100 : 76} />
      <div style={floor} />
      {big ? (
        <>
          <Fire w={124} bottom={44} />
          <Heaps n={3} w={42} gap={46} bottom={44} />
        </>
      ) : (
        <>
          <Heaps n={4} w={38} gap={40} bottom={42} />
          <Fire w={78} bottom={44} />
        </>
      )}
      {kind === "family" && (
        <>
          <Img f="ev-mandap-396" style={{ left: u(46), bottom: u(84), width: u(50) }} />
          <Img f="ev-mandap-396" style={{ right: u(46), bottom: u(84), width: u(50) }} />
        </>
      )}
    </>
  );
}

function windowFor(kind: TraditionalPageKind, index: number) {
  if (kind === "cover") return { top: 150, bottom: 204, left: 90, right: 90 };
  const big = kind === "invitation" || (kind === "page" && index % 2 === 0);
  return { top: 134, bottom: big ? 178 : kind === "family" ? 142 : 134, left: 86, right: 86 };
}

export const saptapadiTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#7c1730",
    text: "#2b0c24",
    name: "#8a1f3c",
    label: "#4a1538",
    labelInk: "#ffe9b8",
    rule: "#b08433",
    fontTitle: "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: locale === "en" ? "var(--w-font-script)" : "var(--w-font-display)",
  }),
  Art,
  window: windowFor,
  base: 13,
};
