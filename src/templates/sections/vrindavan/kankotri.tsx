import { useId, type CSSProperties, type ReactNode } from "react";
import { siteStrings } from "../../engine/strings";
import { vrindavanPages } from "./kankotri-pages";
import { vrindavanTraditional } from "./traditional";
import type { KankotriCoverProps, KankotriStyle } from "../extension";

/**
 * Vrindavan Kankotri. The cover is the website hero: the painted Pichwai cover card (Ganesh above, Krishna and the
 * cow below) on cream paper with the couple's lettering on it (names, date, city and hashtag), at the same size and position (sizes are `--k-u`
 * units, see KankotriCoverProps). The inner pages are the same paper with the cover card's own border (gold leaf vine
 * and red lotus buds, corner rosettes) cut from the painting and re-laid around the page, the painted Ganesh as the
 * header, and a round crop of the website's event paintings (haldi bowl, raas dancers, the pheras, Nandi) as the
 * programme markers.
 */

const ART = "/templates/vrindavan";
const COVER = `${ART}/card-cover.webp`;
/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

const INK = "var(--w-accent, #7a1f1f)";
const GOLD = "#a67c24";
const PAPER = "#f2e0c1";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const and = siteStrings(p.locale).and;
  /** A text area on the card, as fractions of the card (the website's Slot). */
  const slot = (x0: number, y0: number, x1: number, y1: number): CSSProperties => ({
    position: "absolute",
    left: `${x0 * 100}%`,
    top: `${y0 * 100}%`,
    width: `${(x1 - x0) * 100}%`,
    height: `${(y1 - y0) * 100}%`,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    overflow: "hidden",
    color: INK,
  });
  const body: CSSProperties = { margin: 0, fontSize: u(16.056), lineHeight: 1.45 };
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--w-bg)", color: "var(--w-text)", fontFamily: "var(--w-font-body)", fontSize: u(16), lineHeight: 1.5 }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          marginLeft: u(-224),
          top: u(24),
          width: u(448),
          boxSizing: "border-box",
          overflow: "hidden",
          border: `${u(1)} solid var(--w-line)`,
          borderRadius: u(16),
          background: "var(--w-surface)",
          boxShadow: `0 ${u(20)} ${u(60)} ${u(-20)} rgb(122 31 31 / 0.25)`,
        }}
      >
        <img src={COVER} width={720} height={1279} alt="" style={{ display: "block", width: "100%", height: "auto" }} />
        {p.blessing && (
          <div style={slot(0.2, 0.285, 0.8, 0.338)}>
            <p lang="sa" style={{ margin: 0, fontSize: u(12.042), lineHeight: 1.6, whiteSpace: "pre-line" }}>{p.blessing}</p>
          </div>
        )}
        <div style={slot(0.2, 0.682, 0.8, 0.878)}>
          {/* The website sets the groom first whatever the order of the invitation. */}
          <h1 style={{ margin: 0, fontSize: u(23.192), fontWeight: 500, lineHeight: 1.2, overflowWrap: "anywhere" }}>
            {p.groom} <span style={{ fontFamily: "var(--w-font-script)" }}>{and}</span> {p.bride}
          </h1>
          {p.date && <p style={{ ...body, marginTop: u(13.38) }}>{p.date}</p>}
          {p.city && <p style={body}>{p.city}</p>}
          {p.data.hashtag && <p style={{ ...body, marginTop: u(13.38) }}>{p.data.hashtag}</p>}
        </div>
      </div>
    </div>
  );
}

/* The cover card's border, cut from the painting (pixels of card-cover.webp, 720 x 1279) and laid around the page at
   the cover's own scale. One source pixel is S reference px. */
const S = 0.62;
const RING_PX = 70; // thickness of the border: vine + lotus buds + inner rule
const RING = RING_PX * S;
const EDGE = 14; // gap between the page edge and the border, in reference px
/** The lotus buds repeat about every 44.3 px; a tile is one repeat, starting in the gap between two buds. */
const PERIOD = 44.3;
const RUN_H = PERIOD * 16;
const RUN_V = PERIOD * 25;

/** One side of the border (top or left) as a seamless strip: an SVG whose tiles are windows onto the painting. */
function Strip({ id, vertical }: { id: string; vertical?: boolean }) {
  const image = (x: number, y: number) => <image href={COVER} x={-x} y={-y} width={720} height={1279} />;
  // Top: leaf vine y 112-136, lotus buds y 136-182, windows start at x 188. Left: vine x 76-98, buds x 98-146, windows start at y 224.
  const vb = vertical ? `0 0 ${RING_PX} ${RUN_V}` : `0 0 ${RUN_H} ${RING_PX}`;
  return (
    <svg viewBox={vb} preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} aria-hidden>
      <defs>
        <pattern id={`${id}v`} patternUnits="userSpaceOnUse" width={vertical ? 22 : PERIOD} height={vertical ? PERIOD : 24}>
          {vertical ? image(76, 224) : image(188, 112)}
        </pattern>
        <pattern id={`${id}l`} patternUnits="userSpaceOnUse" x={vertical ? 22 : 0} y={vertical ? 0 : 24} width={vertical ? 48 : PERIOD} height={vertical ? PERIOD : 46}>
          {vertical ? image(98, 224) : image(188, 136)}
        </pattern>
      </defs>
      {vertical ? (
        <>
          <rect x={0} y={0} width={22} height={RUN_V} fill={`url(#${id}v)`} />
          <rect x={22} y={0} width={48} height={RUN_V} fill={`url(#${id}l)`} transform="translate(0,0)" />
        </>
      ) : (
        <>
          <rect x={0} y={0} width={RUN_H} height={24} fill={`url(#${id}v)`} />
          <rect x={0} y={24} width={RUN_H} height={46} fill={`url(#${id}l)`} />
        </>
      )}
    </svg>
  );
}

/** The top-left corner (vine turning the corner, the rosette); the other three are its mirror images. */
function Corner({ style }: { style: CSSProperties }) {
  return (
    <svg viewBox={`0 0 ${RING_PX} ${RING_PX}`} aria-hidden style={{ position: "absolute", width: u(RING), height: u(RING), display: "block", ...style }}>
      <image href={COVER} x={-76} y={-112} width={720} height={1279} />
    </svg>
  );
}

/** Cream paper with the cover card's fine fibres under the border. */
function Frame() {
  const id = useId().replace(/\W/g, "");
  const at = u(EDGE);
  const inner = u(EDGE + RING);
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, backgroundColor: PAPER, backgroundImage: `repeating-linear-gradient(90deg,rgba(150,115,60,.07) 0,rgba(150,115,60,.07) ${u(0.7)},transparent ${u(0.7)},transparent ${u(4.6)})` }}>
      <style>{`
        .k-inner{font-weight:500}
        .k-script{color:${INK}}
        .k-inner:has(.k-events):not(:has(.k-rule)){font-size:1.02em}.k-inner{inset:${u(EDGE + RING + 14)};font-size:1.06em}
        .k-root:not(:has(.k-page + .k-page)) .k-inner{font-size:1em}
        .k-muted{color:#6a4a3a}
        .k-rule{background:linear-gradient(90deg,transparent,${GOLD},transparent);opacity:1;height:0.3mm}
        .k-events td{border-bottom-color:rgba(166,124,36,.4)}
      `}</style>
      <div style={{ position: "absolute", left: inner, right: inner, top: at, height: u(RING) }}>
        <Strip id={`${id}t`} />
      </div>
      <div style={{ position: "absolute", left: inner, right: inner, bottom: at, height: u(RING), transform: "scaleY(-1)" }}>
        <Strip id={`${id}b`} />
      </div>
      <div style={{ position: "absolute", top: inner, bottom: inner, left: at, width: u(RING) }}>
        <Strip id={`${id}l`} vertical />
      </div>
      <div style={{ position: "absolute", top: inner, bottom: inner, right: at, width: u(RING), transform: "scaleX(-1)" }}>
        <Strip id={`${id}r`} vertical />
      </div>
      <Corner style={{ left: at, top: at }} />
      <Corner style={{ right: at, top: at, transform: "scaleX(-1)" }} />
      <Corner style={{ left: at, bottom: at, transform: "scaleY(-1)" }} />
      <Corner style={{ right: at, bottom: at, transform: "scale(-1,-1)" }} />
    </div>
  );
}

/** The painted Ganesh from the cover card, faded into the paper (the website prints no invocation text). */
function Invocation() {
  const [x, y, w, h] = [315, 243, 90, 110];
  return (
    <div aria-hidden style={{ position: "relative", width: "3.6em", aspectRatio: `${w} / ${h}`, flexShrink: 0, overflow: "hidden", WebkitMaskImage: "radial-gradient(closest-side,#000 78%,transparent 100%)", maskImage: "radial-gradient(closest-side,#000 78%,transparent 100%)" }}>
      <img src={COVER} alt="" style={{ position: "absolute", maxWidth: "none", width: `${(720 / w) * 100}%`, left: `${(-x / w) * 100}%`, top: `${(-y / h) * 100}%` }} />
    </div>
  );
}

/** Round crops of the event paintings, using the website's own mapping from celebration to painting. */
const CROP: Record<string, { src: string; box: [number, number, number] }> = {
  haldi: { src: "card-haldi.webp", box: [363, 850, 230] },
  raas: { src: "card-raas.webp", box: [285, 845, 330] },
  fera: { src: "card-fera.webp", box: [185, 850, 360] },
  arrival: { src: "card-arrival.webp", box: [230, 870, 340] },
};

function Marker({ kind }: { kind: string }) {
  const art = kind === "haldi" ? "haldi" : kind === "garba" || kind === "sangeet" ? "raas" : kind === "ceremony" || kind === "reception" ? "fera" : "arrival";
  const { src, box } = CROP[art];
  const [x, y, size] = box;
  return (
    <div aria-hidden style={{ position: "relative", width: "1.9em", height: "1.9em", overflow: "hidden", borderRadius: "50%", border: `0.25mm solid ${GOLD}`, boxSizing: "border-box", background: PAPER }}>
      <img src={`${ART}/${src}`} alt="" style={{ position: "absolute", maxWidth: "none", width: `${(720 / size) * 100}%`, left: `${(-x / size) * 100}%`, top: `${(-y / size) * 100}%` }} />
    </div>
  );
}

/** The QR on a white card (quiet zone kept) with a thin gold border. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <>
      <div style={{ background: "#fff", padding: "5%", width: "84%", margin: "0 auto", border: `0.3mm solid ${GOLD}`, borderRadius: "1mm" }}>
        <div className="k-qr" dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </>
  );
}

export const vrindavanKankotri: KankotriStyle = {
  match: (c) => c.base === "vrindavan" || c.sections.find((s) => s.key === "hero")?.variant === "vrindavan",
  Cover,
  Pages: (p) => vrindavanPages(p, <Cover {...p} />),
  Frame,
  Invocation,
  Marker,
  Qr,
  Traditional: vrindavanTraditional,
};
