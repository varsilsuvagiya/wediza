import type { CSSProperties } from "react";
import type { TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Aaras skin of the traditional kankotri (a Jain wedding): white marble derasar arches, carved jali screens, the toran and
 * the lotus pond with lit lamps. No deity is drawn.
 */

const ART = "/templates/aaras";
const u = (n: number) => `calc(${n} * var(--k-u))`;

function Img({ f, style }: { f: string; style: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
  return <img src={`${ART}/${f}.webp`} alt="" aria-hidden style={{ position: "absolute", display: "block", maxWidth: "none", ...style }} />;
}

const marble: CSSProperties = { position: "absolute", inset: 0, background: "linear-gradient(#f6f1e6, #efe6d4)" };

function Toran({ h = 70 }: { h?: number }) {
  return <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: u(h), background: `url("${ART}/toran.webp") 50% 0 / ${u((h * 390) / 70)} ${u(h)} repeat-x` }} />;
}

/** The lotus pond across the foot of the page. */
function Pond({ h }: { h: number }) {
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: u(h * 0.45), background: "#cfe3dc" }} />
      <Img f="lotus-1170" style={{ left: 0, bottom: 0, width: u(559), height: u(h) }} />
    </>
  );
}

function Lamps({ w, bottom, x }: { w: number; bottom: number; x: number }) {
  return (
    <>
      <Img f="lamp-396" style={{ left: u(x), bottom: u(bottom), width: u(w) }} />
      <Img f="lamp-396" style={{ right: u(x), bottom: u(bottom), width: u(w) }} />
    </>
  );
}

/** The phone screen's arch (1170 × 2532) at the page's width; `top` lifts it so the dense pages keep their room. */
function Arch({ top }: { top: number }) {
  return <Img f="arch-m-1170" style={{ left: 0, top: u(top), width: u(559) }} />;
}

/** Carved jali screens standing at the two edges. */
function Jali({ w, bottom }: { w: number; bottom: number }) {
  return (
    <>
      <Img f="door-l-780" style={{ left: 0, bottom: u(bottom), width: u(w) }} />
      <Img f="door-r-780" style={{ right: 0, bottom: u(bottom), width: u(w) }} />
    </>
  );
}

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  return (
    <>
      <style>{`img[src="/kankotri/deity/ganesh.webp"]{display:none!important}`}</style>
      <div style={marble} />
      {kind === "cover" && (
        <>
          <Arch top={-52} />
          <Toran h={84} />
          <Pond h={172} />
          <Img f="lamp-396" style={{ left: u(226), bottom: u(54), width: u(107) }} />
          <Img f="ev-kalash-396" style={{ left: u(62), bottom: u(104), width: u(84) }} />
          <Img f="ev-kalash-396" style={{ right: u(62), bottom: u(104), width: u(84) }} />
        </>
      )}
      {kind === "invitation" && (
        <>
          <Arch top={-112} />
          <Toran h={72} />
          <Pond h={140} />
          <Lamps w={62} bottom={50} x={68} />
        </>
      )}
      {kind === "events" && (
        <>
          <Arch top={-132} />
          <Toran h={66} />
          <Pond h={112} />
          <Lamps w={46} bottom={34} x={60} />
        </>
      )}
      {(kind === "family" || kind === "page") && (
        <>
          <Arch top={-132} />
          {(kind === "family" || index % 2 === 1) && <Jali w={46} bottom={70} />}
          <Toran h={66} />
          <Pond h={124} />
          {kind === "page" && index % 2 === 0 ? (
            <>
              <Img f="lamp-396" style={{ left: u(244), bottom: u(30), width: u(72) }} />
              <Img f="ev-kalash-396" style={{ left: u(150), bottom: u(36), width: u(56) }} />
              <Img f="ev-kalash-396" style={{ right: u(150), bottom: u(36), width: u(56) }} />
            </>
          ) : (
            <Lamps w={54} bottom={40} x={66} />
          )}
        </>
      )}
    </>
  );
}

function windowFor(kind: TraditionalPageKind, index: number) {
  if (kind === "cover") return { top: 142, bottom: 196, left: 82, right: 82 };
  if (kind === "invitation") return { top: 92, bottom: 138, left: 76, right: 76 };
  if (kind === "events") return { top: 76, bottom: 104, left: 70, right: 70 };
  return { top: 80, bottom: kind === "page" && index % 2 === 0 ? 132 : 114, left: 66, right: 66 };
}

export const aarasTraditional: TraditionalSkin = {
  tokens: (locale) => ({
    title: "#6e1f2a",
    text: "#3b322a",
    name: "#8f2735",
    label: "#6e1f2a",
    labelInk: "#fff5e0",
    rule: "#a8843f",
    fontTitle: "var(--w-font-display)",
    fontText: "var(--w-font-body)",
    fontName: locale === "en" ? "var(--w-font-script)" : "var(--w-font-display)",
  }),
  Art,
  window: windowFor,
  base: 13,
};
