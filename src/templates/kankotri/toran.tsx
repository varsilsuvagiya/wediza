import type { CSSProperties, ReactNode } from "react";
import { toranTraditional } from "../sections/toran/traditional";
import type { KankotriCoverProps, KankotriStyle } from "../sections/extension";
import { fullPages } from "./full-pages";
import { tr } from "../engine/style";

/**
 * Toran Kankotri. The cover is the website hero rebuilt for print: the mango-leaf toran with marigold tassels over the
 * door, marigold strings down both edges, brass diyas at the foot, then Ganesh, the monogram wreath, the script names
 * and the date, in the same fonts, colours and positions (sizes are `--k-u` units, see KankotriCoverProps).
 * Inner pages keep the toran at the head, the marigold strings at both edges and the diyas at the foot.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

/** The accent, deepened toward the text colour as the website's `w-accent-text` does. */
const ACCENT_TEXT = "color-mix(in oklab, var(--w-accent) 62%, var(--w-text))";
const MARIGOLD = "#f08a24";
const JASMINE = "#ffd166";
const CREAM = "#f4efe2";

/** Vertical string of marigolds, as on the website. */
function MarigoldString({ style }: { style: CSSProperties }) {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        width: u(10),
        background: `radial-gradient(circle at 50% 50%, ${MARIGOLD} 0 ${u(4.2)}, transparent ${u(4.6)}) 0 0 / ${u(10)} ${u(22)}, radial-gradient(circle at 50% 50%, ${JASMINE} 0 ${u(3.6)}, transparent ${u(4)}) 0 ${u(11)} / ${u(10)} ${u(22)}, linear-gradient(90deg, transparent ${u(4.5)}, ${CREAM} ${u(4.5)} ${u(5.5)}, transparent ${u(5.5)})`,
        ...style,
      }}
    />
  );
}

/** Mango-leaf band with marigold tassels: the toran over the door. `short` is the same band with two beads per tassel, for the inner pages. */
function ToranBand({ style, short }: { style: CSSProperties; short?: boolean }) {
  const tassels = [8, 20, 32, 44, 56, 68, 80, 92];
  const beads = short ? [11, 14.2] : [11, 14, 17];
  return (
    <svg viewBox={short ? "0 0 100 17" : "0 0 100 24"} preserveAspectRatio="none" aria-hidden style={{ position: "absolute", display: "block", ...style }}>
      <path d="M0 0h100v7c-4 0-4 4-8.3 4S87.4 7 83.3 7 79 11 75 11s-4.3-4-8.4-4-4.2 4-8.3 4-4.2-4-8.3-4-4.2 4-8.3 4-4.2-4-8.3-4S29.2 11 25 11s-4.2-4-8.3-4-4.2 4-8.4 4S4 7 0 7z" style={{ fill: "color-mix(in oklab, var(--w-accent2) 85%, #000)" }} />
      {Array.from({ length: 25 }, (_, i) => (
        <path key={i} d={`M${i * 4 + 2} 2l1.4 4-1.4 2.4-1.4-2.4z`} style={{ fill: "color-mix(in oklab, var(--w-accent2) 55%, #9be27a)" }} opacity="0.8" />
      ))}
      {tassels.map((x) => (
        <g key={x}>
          <line x1={x} y1="8" x2={x} y2={short ? 14.2 : 19} stroke={CREAM} strokeWidth="0.35" />
          {beads.map((y, j) => (
            <circle key={y} cx={x} cy={y} r={j === beads.length - 1 ? 1.6 : 1.25} fill={j % 2 ? JASMINE : MARIGOLD} />
          ))}
        </g>
      ))}
    </svg>
  );
}

/** Brass diya. */
function Diya({ style }: { style: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 60" aria-hidden style={{ position: "absolute", display: "block", ...style }}>
      <path d="M20 4c3 5 4 9 0 14-4-5-3-9 0-14z" fill="#ffb347" />
      <path d="M20 8c1.5 3 2 5 0 8-2-3-1.5-5 0-8z" fill="#fff2b3" />
      <path d="M6 22h28c-1 6-6 10-14 10S7 28 6 22z" fill="#c9962e" />
      <rect x="17" y="32" width="6" height="14" fill="#b3822a" />
      <path d="M8 56c2-6 6-10 12-10s10 4 12 10z" fill="#c9962e" />
    </svg>
  );
}

/** The website's Ganesh mark. */
function Ganesh({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden style={{ display: "block", color: ACCENT_TEXT, ...style }}>
      <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <path d="M32 14c-7 0-12 5-12 11 0 4 2 6 4 8-2 2-3 5-2 8 1 4 5 6 8 5m2-32c7 0 12 5 12 11 0 4-2 6-4 8m-8-19v6m-5 11c2 3 6 3 8 0m-1 3c0 6-2 11-7 13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="27" cy="25" r="1.2" fill="currentColor" />
      <circle cx="37" cy="25" r="1.2" fill="currentColor" />
    </svg>
  );
}

/** The invitation wording is as long as the couple wrote it: smaller type for longer texts (it sits between the two corner diyas). */
function inviteBox(text: string): { fs: number; w: number } {
  const n = text.length;
  return n <= 220 ? { fs: 12.5, w: 380 } : n <= 340 ? { fs: 11, w: 400 } : { fs: 10, w: 410 };
}

const first = (s: string) => Array.from(s.trim())[0] ?? "";

function Cover(p: KankotriCoverProps) {
  const fill: CSSProperties = { position: "absolute", inset: 0 };
  const welcome = tr(p.data.welcome, p.locale);
  return (
    <div style={{ ...fill, overflow: "hidden", background: "var(--w-bg)", color: "var(--w-text)", fontFamily: "var(--w-font-body)", fontSize: u(16), lineHeight: 1.5 }}>
      <ToranBand style={{ left: 0, right: 0, top: 0, width: "100%", height: "16%" }} />
      <MarigoldString style={{ top: "6%", bottom: 0, left: u(8) }} />
      <MarigoldString style={{ top: "6%", bottom: 0, right: u(8) }} />
      <Diya style={{ left: u(20), bottom: u(12), height: u(64), width: u(42.667) }} />
      <Diya style={{ right: u(20), bottom: u(12), height: u(64), width: u(42.667) }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: "15%", padding: `0 ${u(32)}`, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <Ganesh style={{ width: u(56), height: u(56), marginTop: u(16) }} />
        <p lang="sa" style={{ margin: `${u(8)} 0 0`, fontSize: u(16), color: ACCENT_TEXT }}>॥ श्री गणेशाय नमः ॥</p>
        {/* Initials inside a leaf wreath */}
        <div style={{ position: "relative", margin: `${u(24)} 0`, width: u(224), height: u(224), display: "grid", placeItems: "center" }}>
          <svg viewBox="0 0 200 200" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
            <circle cx="100" cy="100" r="84" fill="none" style={{ stroke: "var(--w-accent)" }} strokeWidth="1.2" />
            {Array.from({ length: 22 }, (_, i) => {
              const a = (i / 22) * Math.PI * 2;
              const x = 100 + Math.cos(a) * 84;
              const y = 100 + Math.sin(a) * 84;
              const rot = (a * 180) / Math.PI + (i % 2 ? 60 : 120);
              return <ellipse key={i} cx={x} cy={y} rx="9" ry="3.4" transform={`rotate(${rot} ${x} ${y})`} style={{ fill: i % 3 === 0 ? "var(--w-accent)" : "color-mix(in oklab, var(--w-accent2) 70%, var(--w-bg))" }} />;
            })}
          </svg>
          <span style={{ position: "relative", fontFamily: "var(--w-font-display)", fontSize: u(88), lineHeight: 1 }}>
            {first(p.groom)}
            <span style={{ color: ACCENT_TEXT, marginLeft: u(-8), verticalAlign: "-0.15em", fontSize: u(64) }}>{first(p.bride)}</span>
          </span>
        </div>
        <h1 style={{ margin: 0, fontFamily: "var(--w-font-script)", fontWeight: 400, fontSize: `calc(49.6 * var(--k-u) * var(--w-scale))`, lineHeight: 1.25 }}>
          {p.groom} <span style={{ color: ACCENT_TEXT, fontSize: "0.7em" }}>&amp;</span> {p.bride}
        </h1>
        {/* The couple's welcome line, from the wedding data as the website reads it. Its `w-body` class also gets the 1.85 line height the website applies to Gujarati and Hindi (a global rule in sage.css). */}
        {welcome && <p style={{ margin: `${u(12)} 0 0`, maxWidth: u(320), fontFamily: "var(--w-font-body)", fontSize: u(18), lineHeight: p.locale === "en" ? 1.625 : 1.85, fontStyle: "italic", color: "var(--w-muted)" }}>{welcome}</p>}
        {p.date && <p style={{ margin: `${u(12)} 0 0`, fontFamily: "var(--w-font-display)", fontSize: u(16), lineHeight: 1.05, letterSpacing: "0.025em" }}>{p.date}</p>}
      </div>
      {/* The two-page card has no other place for the invitation wording (the booklet carries it on page 2): it goes in the free space below the date, where the website has its "scroll down" button. */}
      {p.format === "two" && p.invitation && (
        <p style={{ position: "absolute", left: "50%", bottom: u(22), width: u(inviteBox(p.invitation).w), margin: 0, transform: "translateX(-50%)", textAlign: "center", fontSize: u(inviteBox(p.invitation).fs), lineHeight: 1.55, fontStyle: "italic", color: "var(--w-muted)" }}>{p.invitation}</p>
      )}
    </div>
  );
}

/** Paper, the short toran at the head, marigold strings at both edges and a diya in each lower corner. */
function Frame({ page }: { page: number }) {
  // The cover replaces page 0 of the two-page card and the booklet, so a Frame on page 0 is the single-page card, which holds everything.
  const inset = page === 0 ? "12.5% 12% 4%" : "16% 12% 7%";
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "var(--w-bg)" }}>
      {/* The website sets text in the body font and uses the deepened accent for accent text. The page's `:lang(gu|hi)` rule gives every element its own font, so the fonts are set on `.k-inner *`. */}
      <style>{`.k-inner *{font-family:var(--w-font-body)}.k-inner .k-display{font-family:var(--w-font-display)}.k-inner .k-script{font-family:var(--w-font-script)}.k-inner{inset:${inset}}.k-accent{color:${ACCENT_TEXT}}.k-rule{background:linear-gradient(90deg,transparent,var(--w-accent),transparent);opacity:1;width:50%}.k-events td{border-bottom:0.25mm dotted var(--w-line)}`}</style>
      <ToranBand short style={{ left: 0, right: 0, top: 0, width: "100%", height: "12%" }} />
      <MarigoldString style={{ top: "7%", bottom: 0, left: u(8) }} />
      <MarigoldString style={{ top: "7%", bottom: 0, right: u(8) }} />
      <Diya style={{ left: u(20), bottom: u(12), height: u(64), width: u(42.667) }} />
      <Diya style={{ right: u(20), bottom: u(12), height: u(64), width: u(42.667) }} />
    </div>
  );
}

/** Ganesh and the Devanagari invocation, as at the head of the website (it prints the same line in every language). */
function Invocation() {
  return (
    <>
      <Ganesh style={{ width: "2.7em", height: "2.7em", flexShrink: 0 }} />
      <p lang="sa" style={{ fontSize: "0.95em", marginTop: "0.35em", color: ACCENT_TEXT }}>॥ श्री गणेशाय नमः ॥</p>
    </>
  );
}

/** A marigold bead, as on the website's story thread. */
function Marker() {
  return <span style={{ display: "block", width: "0.95em", height: "0.95em", borderRadius: "50%", marginTop: "0.1em", background: "radial-gradient(circle at 35% 30%, #fff3c4, var(--w-accent))", boxShadow: "0 0 0 0.3mm var(--w-bg), 0 0 0 0.5mm var(--w-line)" }} />;
}

/** The website's double keyline (card, gap, inner keyline) around a white tile. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div style={{ background: "var(--w-surface)", border: "0.3mm solid var(--w-line)", padding: "1mm" }}>
      <div style={{ border: "0.3mm solid var(--w-line)", padding: "1.4mm 1.4mm 1mm" }}>
        <div className="k-qr" style={{ aspectRatio: "1", background: "#fff", padding: "1mm" }} dangerouslySetInnerHTML={{ __html: svg }} />
        {caption}
      </div>
    </div>
  );
}

export const toranKankotri: KankotriStyle = {
  Traditional: toranTraditional,
  match: (c) => c.base === "toran" || c.sections.find((s) => s.key === "hero")?.variant === "toran",
  Cover,
  Pages: (p) => fullPages(p, <Cover {...p} />, toranKankotri),
  Frame,
  Invocation,
  Marker,
  Qr,
};
