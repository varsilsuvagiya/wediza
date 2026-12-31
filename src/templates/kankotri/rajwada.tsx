import type { CSSProperties, ReactNode } from "react";
import { rajwadaTraditional } from "../sections/rajwada/traditional";
import { fullPages } from "./full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../sections/extension";
import { siteStrings } from "../engine/strings";
import { GaneshMark } from "../sections/shared";

/**
 * Rajwada Kankotri. The cover is the website hero rebuilt for print: maroon ground with the gold lattice (jaali), the
 * double palace arch, "save the date", a lotus, the names in Pinyon Script, a diamond rule, the date and the city, in
 * the same fonts, colours and positions (sizes are `--k-u` units, see KankotriCoverProps).
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

/** The accent, deepened toward the text colour as the website's `w-accent-text` does. */
const ACCENT_TEXT = "color-mix(in oklab, var(--w-accent) 62%, var(--w-text))";

/** The website's jaali: two sets of faint accent diagonals every 22px. */
const JAALI = `repeating-linear-gradient(45deg, color-mix(in oklab, var(--w-accent) 10%, transparent) 0 ${u(1)}, transparent ${u(1)} ${u(22)}), repeating-linear-gradient(-45deg, color-mix(in oklab, var(--w-accent) 10%, transparent) 0 ${u(1)}, transparent ${u(1)} ${u(22)})`;

/** Lotus with two rules, as the website's `Ornament`. */
function Lotus({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 60 24" aria-hidden style={{ display: "block", width: u(64), height: u(24), color: ACCENT_TEXT, ...style }}>
      <path d="M30 2c4 5 4 11 0 18-4-7-4-13 0-18zM30 20c-6-1-11-5-13-11 6 0 11 4 13 11zM30 20c6-1 11-5 13-11-6 0-11 4-13 11z" fill="currentColor" opacity="0.85" />
      <path d="M2 21h20M38 21h20" stroke="currentColor" strokeWidth="0.8" />
    </svg>
  );
}

/** Two short rules around a small diamond. */
function Diamond({ style }: { style?: CSSProperties }) {
  const rule: CSSProperties = { display: "block", width: u(48), height: u(1), background: "var(--w-line)" };
  return (
    <div aria-hidden style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: u(12), ...style }}>
      <span style={rule} />
      <span style={{ display: "block", width: u(6), height: u(6), transform: "rotate(45deg)", background: "var(--w-accent)" }} />
      <span style={rule} />
    </div>
  );
}

/** The palace arch: an outer line and a fainter inner one, drawn like the website's (non-scaling strokes, 1 and 0.5 px). */
function Arch({ style, squat }: { style: CSSProperties; squat?: boolean }) {
  const outer = squat ? "M6 300V66C6 40 56 16 100 4c44 12 94 36 94 62v234" : "M6 300V118C6 58 58 14 100 4c42 10 94 54 94 114v182";
  const inner = squat ? "M18 300V70C18 48 62 28 100 17c38 11 82 31 82 53v230" : "M18 300V122C18 70 62 30 100 18c38 12 82 52 82 104v178";
  return (
    <svg viewBox="0 0 200 300" preserveAspectRatio="none" fill="none" aria-hidden style={{ position: "absolute", color: ACCENT_TEXT, ...style }}>
      <path d={outer} stroke="currentColor" vectorEffect="non-scaling-stroke" style={{ strokeWidth: u(1) }} />
      <path d={inner} stroke="currentColor" vectorEffect="non-scaling-stroke" opacity="0.6" style={{ strokeWidth: u(0.5) }} />
    </svg>
  );
}

function Cover(p: KankotriCoverProps) {
  const t = siteStrings(p.locale);
  const en = p.locale === "en";
  // The invitation is as long as the couple wrote it: a little smaller for longer texts so it stays under the city.
  const n = p.invitation.length;
  const inviteSize = n <= 200 ? 12.5 : n <= 320 ? 11 : 10;
  const name: CSSProperties = { display: "block", fontFamily: "var(--w-font-script)", fontWeight: 400, fontSize: `calc(67.2 * var(--k-u) * var(--w-scale))`, lineHeight: 1, color: ACCENT_TEXT };
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: `${JAALI}, var(--w-bg)`, color: "var(--w-text)", fontFamily: "var(--w-font-body)", fontSize: u(16), lineHeight: 1.5 }}>
      <Arch style={{ left: "6%", top: "4%", width: "88%", height: "92%" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: `${u(64)} ${u(24)}`, textAlign: "center" }}>
        <div style={{ position: "relative", maxWidth: u(448) }}>
          <p style={{ margin: 0, fontSize: u(11.52), lineHeight: 1.5, letterSpacing: en ? "0.22em" : "0.02em", textTransform: en ? "uppercase" : "none", color: ACCENT_TEXT }}>{t.saveTheDate}</p>
          <Lotus style={{ margin: `${u(24)} auto 0` }} />
          <h1 style={{ margin: `${u(32)} 0 0`, font: "inherit" }}>
            <span style={name}>{p.groom}</span>
            <span style={{ display: "block", margin: `${u(12)} 0`, fontFamily: "var(--w-font-display)", fontSize: u(18), lineHeight: `${u(28)}`, letterSpacing: en ? "0.3em" : undefined, opacity: 0.7 }}>{t.weds}</span>
            <span style={name}>{p.bride}</span>
          </h1>
          <Diamond style={{ marginTop: u(40) }} />
          <p style={{ margin: `${u(24)} 0 0`, fontFamily: "var(--w-font-display)", fontSize: u(20), lineHeight: `${u(28)}` }}>{p.date}</p>
          <p style={{ margin: `${u(4)} 0 0`, fontSize: u(14), lineHeight: `${u(20)}`, color: "var(--w-muted)" }}>{p.city}</p>
        </div>
      </div>
      {/* The two-page card has no other place for the invitation wording (the booklet carries it on page 2): it sits inside the arch, below the city. */}
      {p.format === "two" && p.invitation && (
        <p style={{ position: "absolute", left: "50%", bottom: "8.5%", width: u(330), margin: 0, transform: "translateX(-50%)", textAlign: "center", fontSize: u(inviteSize), lineHeight: 1.7, color: "var(--w-text)", opacity: 0.88 }}>{p.invitation}</p>
      )}
    </div>
  );
}


/** Maroon lattice paper inside a lower palace arch, so the text keeps its room. */
function Frame({ page }: { page: number }) {
  // The cover replaces page 0 of the two-page card and the booklet, so a Frame on page 0 is the single-page card, which holds everything.
  const inset = page === 0 ? "13% 14.5% 6%" : "15.5% 14% 6.5%";
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: `${JAALI}, var(--w-bg)` }}>
      {/* `w-accent-text` (the Ganesh mark) reads --w-accent-strong, which only the website's root defines. The page's `:lang(gu|hi)` rule gives every element its own font, so the fonts are set on `.k-inner *`. */}
      <style>{`.k-root{--w-accent-strong:${ACCENT_TEXT}}.k-inner *{font-family:var(--w-font-body)}.k-inner .k-display{font-family:var(--w-font-display)}.k-inner .k-script{font-family:var(--w-font-script)}.k-inner:has(.k-events):not(:has(.k-rule)){font-size:.96em}.k-inner{inset:${inset}}.k-accent{color:${ACCENT_TEXT}}.k-rule{background:linear-gradient(90deg,transparent,var(--w-accent),transparent);opacity:1;width:46%}`}</style>
      <Arch squat style={{ left: "2.5%", top: "2.5%", width: "95%", height: "95%" }} />
    </div>
  );
}

/** The Ganesh mark the website's invitation section opens with. */
function Invocation() {
  return (
    <span style={{ display: "block", width: "2.9em", height: "2.9em", flexShrink: 0 }}>
      <GaneshMark className="size-full" />
    </span>
  );
}

/** A gold diamond, as in the website's rules. */
function Marker() {
  return <span style={{ display: "block", width: "0.5em", height: "0.5em", margin: "0.4em 0.2em 0", transform: "rotate(45deg)", background: "var(--w-accent)" }} />;
}

/** A gold keyline around a white tile (the quiet zone the code needs on the dark page). */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ border: "0.3mm solid var(--w-accent)", padding: "0.9mm" }}>
        <div className="k-qr" style={{ aspectRatio: "1", background: "#fff", padding: "1.6mm" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const rajwadaKankotri: KankotriStyle = {
  Traditional: rajwadaTraditional,
  match: (c) => c.base === "rajwada",
  Cover,
  Pages: (p) => fullPages(p, <Cover {...p} />, rajwadaKankotri),
  Frame,
  Invocation,
  Marker,
  Qr,
};
