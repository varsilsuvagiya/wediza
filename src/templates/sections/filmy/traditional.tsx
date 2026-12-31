import type { CSSProperties } from "react";
import type { Box, TraditionalPageKind, TraditionalSkin } from "../../kankotri/traditional/skin";

/**
 * Filmy Forever skin of the traditional kankotri: every page is the cinema itself. Red velvet curtains and a gold valance
 * frame a cream premiere ticket (bordered by marquee bulbs) that holds the text; at the foot stand the film camera, the
 * clapperboard, film reels, popcorn and a film strip under the projector light. All drawn here as small vector art (the
 * website has no painted assets). Sizes are reference px: the page is 559 × 791.
 */

const TAIL = `var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), Georgia, serif`;
const F_DISP = `"PL FF Rozha One", ${TAIL}`;
const F_SANS = `"PL FF Manrope", var(--wf-hind-vadodara), var(--wf-hind), system-ui, sans-serif`;
const GOLD = "#F5C542";
const GOLD2 = "#FFE08A";
const DARK = "#1A0809";

function panel(kind: TraditionalPageKind): Box {
  if (kind === "cover") return { top: 108, left: 66, right: 66, bottom: 148 };
  if (kind === "invitation") return { top: 90, left: 52, right: 52, bottom: 100 };
  return { top: 76, left: 46, right: 46, bottom: 92 };
}

/** A curtain: the left one; the right is its mirror. `w` is its width at the top, `tie` the height of the gold tie-back. */
function Curtain({ w, tie }: { w: number; tie: number }) {
  const shape = `M0 0H${w}C${w * 0.95} ${tie * 0.55} ${w * 0.55} ${tie * 0.85} ${w * 0.3} ${tie}C${w * 0.6} ${tie + 90} ${w * 0.72} 680 ${w * 0.8} 791H0Z`;
  return (
    <g>
      <path d={shape} fill="url(#ff-velvet)" />
      {[0.18, 0.4, 0.62, 0.82].map((f) => (
        <path key={f} d={`M${w * f} 0C${w * f * 0.9} ${tie * 0.5} ${w * f * 0.5} ${tie * 0.85} ${w * f * 0.3} ${tie}C${w * f * 0.6} ${tie + 100} ${w * f * 0.75} 660 ${w * f * 0.82} 791`} fill="none" stroke="#3A040B" strokeWidth={3.5} opacity={0.55} />
      ))}
      <path d={shape} fill="none" stroke={GOLD} strokeWidth={1.6} />
      <path d={`M0 ${tie - 6}Q${w * 0.2} ${tie + 8} ${w * 0.36} ${tie - 4}`} fill="none" stroke="url(#ff-gold)" strokeWidth={9} strokeLinecap="round" />
      <path d={`M${w * 0.32} ${tie}l-5 30h12z`} fill="url(#ff-gold)" />
    </g>
  );
}

const Reel = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="url(#ff-gold)" stroke={DARK} strokeWidth={r * 0.07} />
    <circle r={r * 0.82} fill="none" stroke={DARK} strokeWidth={r * 0.04} />
    {[0, 72, 144, 216, 288].map((a) => (
      <circle key={a} cx={0} cy={-r * 0.5} r={r * 0.23} fill={DARK} transform={`rotate(${a})`} />
    ))}
    <circle r={r * 0.13} fill={DARK} />
  </g>
);

/** Film camera on its tripod; origin at the foot's centre. */
const Camera = ({ x, y, s, flip }: { x: number; y: number; s: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M0 -62L-34 0M0 -62L34 0M0 -62V0" stroke="url(#ff-gold)" strokeWidth={6} strokeLinecap="round" />
    <Reel x={-20} y={-130} r={26} />
    <Reel x={28} y={-122} r={20} />
    <rect x={-44} y={-106} width={82} height={48} rx={7} fill="#241012" stroke={GOLD} strokeWidth={2.5} />
    <path d="M38 -92L68 -106V-60L38 -72Z" fill="url(#ff-gold)" stroke={DARK} strokeWidth={2} />
    <circle cx={-18} cy={-82} r={11} fill="none" stroke={GOLD2} strokeWidth={3} />
    <rect x={2} y={-92} width={26} height={5} fill={GOLD} />
    <rect x={2} y={-80} width={18} height={5} fill={GOLD} />
  </g>
);

/** Clapperboard; origin at the bottom left. */
const Clapper = ({ x, y, s, rot = 0 }: { x: number; y: number; s: number; rot?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect y={-70} width={120} height={70} rx={4} fill="#17100F" stroke={GOLD} strokeWidth={2.5} />
    <path d="M8 -46H112M8 -24H112M60 -24V-6" stroke="#FFF1D6" strokeWidth={1.5} opacity={0.7} />
    <rect y={-70} width={120} height={16} fill="#FFF1D6" />
    {[8, 38, 68, 98].map((sx) => (
      <path key={sx} d={`M${sx} -70h14l-8 16h-14z`} fill="#17100F" />
    ))}
    <g transform="translate(0 -72) rotate(-12)">
      <rect y={-17} width={120} height={17} fill="#FFF1D6" stroke={GOLD} strokeWidth={1} />
      {[8, 38, 68, 98].map((sx) => (
        <path key={sx} d={`M${sx} -17h14l-8 17h-14z`} fill="#17100F" />
      ))}
    </g>
  </g>
);

/** Popcorn tub; origin at the bottom centre. */
const Popcorn = ({ x, y, s }: { x: number; y: number; s: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-26, -84, 13], [-9, -94, 15], [12, -92, 14], [28, -82, 12], [-16, -76, 12], [4, -79, 13], [20, -74, 11]].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 ? "#FFF1C4" : "#FFE08A"} stroke="#C9902A" strokeWidth={1.5} />
    ))}
    <path d="M-38 -72H38L28 0H-28Z" fill="#FFF6E3" stroke={GOLD} strokeWidth={2.5} />
    <path d="M-27 -72h13l3 72h-9zM-5 -72h11l-1 72h-9zM19 -72h13l-9 72h-8z" fill="#C71928" />
  </g>
);

const Star = ({ x, y, r, fill = GOLD }: { x: number; y: number; r: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${r / 12}) translate(-12 -12)`} d="m12 1.5 3.1 6.9 7.4.8-5.5 5 1.6 7.4L12 17.8l-6.6 3.8L7 14.2 1.5 9.2l7.4-.8z" fill={fill} />
);

/** A strip of film across the foot of the page. */
const Strip = ({ y }: { y: number }) => (
  <g>
    <rect x={0} y={y} width={559} height={30} fill="#0D0506" />
    <path d={`M4 ${y + 5}H559M4 ${y + 25}H559`} stroke="#FFF1D6" strokeWidth={4.5} strokeDasharray="6 8" opacity={0.8} />
  </g>
);

function Art({ kind, index }: { kind: TraditionalPageKind; index: number }) {
  const p = panel(kind);
  const box = { x: p.left, y: p.top, w: 559 - p.left - p.right, h: 791 - p.top - p.bottom };
  const curtain = { cover: [116, 520], invitation: [92, 470], events: [78, 300], family: [74, 560], page: [88, 400] }[kind] as [number, number];
  const full: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" };
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "radial-gradient(90% 62% at 50% 40%, #A3182B 0%, #5E0B15 48%, #1B0507 90%)" }}>
      <svg viewBox="0 0 559 791" preserveAspectRatio="none" style={full}>
        <defs>
          <linearGradient id="ff-velvet" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#4A0610" />
            <stop offset="0.35" stopColor="#B5182C" />
            <stop offset="0.65" stopColor="#6D0A17" />
            <stop offset="1" stopColor="#A81428" />
          </linearGradient>
          <linearGradient id="ff-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFF0B0" />
            <stop offset="0.5" stopColor="#E9B52B" />
            <stop offset="1" stopColor="#9A6A10" />
          </linearGradient>
          <linearGradient id="ff-beam" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#FFE08A" stopOpacity="0.5" />
            <stop offset="1" stopColor="#FFE08A" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* projector light from the two corners */}
        <path d="M40 791L-40 120L260 80Z M519 791L599 120L299 80Z" fill="url(#ff-beam)" />
        <Curtain w={curtain[0]} tie={curtain[1]} />
        <g transform="translate(559 0) scale(-1 1)">
          <Curtain w={curtain[0]} tie={curtain[1]} />
        </g>
        {/* the valance with its gold fringe */}
        <path d={`M0 0H559V34${"q-34.9375 34 -69.875 0".repeat(8)}Z`} fill="url(#ff-velvet)" stroke="url(#ff-gold)" strokeWidth={4} />
        {Array.from({ length: 9 }, (_, i) => (
          <circle key={i} cx={i * 69.875} cy={38} r={6} fill="url(#ff-gold)" />
        ))}
        {/* the premiere ticket with its marquee of bulbs */}
        <rect x={box.x - 12} y={box.y - 12} width={box.w + 24} height={box.h + 24} rx={20} fill="#2A0A0D" stroke="url(#ff-gold)" strokeWidth={3} />
        <rect x={box.x - 5} y={box.y - 5} width={box.w + 10} height={box.h + 10} rx={14} fill="none" stroke={GOLD2} strokeWidth={6} strokeLinecap="round" strokeDasharray="0 15" />
        <rect x={box.x + 3} y={box.y + 3} width={box.w - 6} height={box.h - 6} rx={10} fill="#FFF6E3" />
        <rect x={box.x + 9} y={box.y + 9} width={box.w - 18} height={box.h - 18} rx={6} fill="none" stroke="#B8861F" strokeWidth={1.4} />
        <rect x={box.x + 13} y={box.y + 13} width={box.w - 26} height={box.h - 26} rx={4} fill="none" stroke="#C71928" strokeWidth={0.8} />
        {/* the marquee star over the ticket */}
        <Star x={279.5} y={p.top - 12} r={kind === "cover" ? 34 : 24} fill="url(#ff-gold)" />
        {[-1, 1].map((d) => (
          <g key={d}>
            <Star x={279.5 + d * (kind === "cover" ? 50 : 38)} y={p.top - 14} r={12} />
            <Star x={279.5 + d * (kind === "cover" ? 76 : 60)} y={p.top - 14} r={7} />
          </g>
        ))}
        <Strip y={761} />
        {kind === "cover" && (
          <>
            <Camera x={92} y={764} s={1.3} />
            <Clapper x={214} y={758} s={1.15} rot={-4} />
            <Reel x={385} y={720} r={42} />
            <Popcorn x={478} y={764} s={1.45} />
          </>
        )}
        {kind === "invitation" && (
          <>
            <Camera x={76} y={764} s={0.8} />
            <Reel x={255} y={728} r={30} />
            <Reel x={312} y={736} r={24} />
            <Popcorn x={492} y={764} s={1} />
          </>
        )}
        {kind === "events" &&
          (index % 2 ? (
            <>
              <Reel x={52} y={724} r={36} />
              <Reel x={100} y={742} r={22} />
              <Popcorn x={502} y={764} s={0.92} />
            </>
          ) : (
            <>
              <Clapper x={16} y={758} s={0.82} rot={-6} />
              <Camera x={492} y={764} s={0.66} flip />
            </>
          ))}
        {kind === "family" && (
          <>
            <Popcorn x={58} y={764} s={0.92} />
            <Clapper x={440} y={756} s={0.8} rot={5} />
          </>
        )}
        {kind === "page" && (
          <>
            <Camera x={68} y={764} s={0.7} />
            <Reel x={279} y={730} r={30} />
            <Camera x={491} y={764} s={0.7} flip />
          </>
        )}
      </svg>
    </div>
  );
}

function windowFor(kind: TraditionalPageKind): Box {
  const p = panel(kind);
  const bottom = { cover: 182, invitation: 134, events: 122, family: 122, page: 122 }[kind];
  return { top: p.top + 28, left: p.left + 24, right: p.right + 24, bottom };
}

export const filmyTraditional: TraditionalSkin = {
  tokens: () => ({ title: "#8E1422", text: "#2A1410", name: "#C71950", label: "#6A0D18", labelInk: GOLD2, rule: "#B8861F", fontTitle: F_DISP, fontText: F_SANS, fontName: F_DISP }),
  Art,
  window: windowFor,
  base: 12.5,
};
