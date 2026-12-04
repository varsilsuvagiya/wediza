import type { CSSProperties, ReactNode } from "react";
import type { KankotriCoverProps, KankotriStyle } from "../sections/extension";
import { siteStrings } from "../engine/strings";
import { fullPages } from "./full-pages";
import { GaneshMark } from "../sections/shared";

/**
 * Kesariya Kankotri. The cover is the website's first screen rebuilt for print: the bandhani-dotted ground inside the
 * double saffron-and-green frame, and the double-bordered card with Ganesh, the invocation, the names in Rozha One,
 * the date between two rules and the city, in the same fonts, colours and positions (sizes are `--k-u` units, see
 * KankotriCoverProps). The inner pages use the same ground, frame and card, so the whole card belongs together.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

/** The accent, deepened toward the text colour as the website's `w-accent-text` does. */
const ACCENT_TEXT = "color-mix(in oklab, var(--w-accent) 62%, var(--w-text))";

/** The website's bandhani ground: saffron and green dots on a 16px grid. */
const BANDHANI = `radial-gradient(circle, color-mix(in oklab, var(--w-accent) 35%, transparent) ${u(1.3)}, transparent ${u(1.6)}) 0 0 / ${u(16)} ${u(16)}, radial-gradient(circle, color-mix(in oklab, var(--w-accent2) 30%, transparent) ${u(1)}, transparent ${u(1.3)}) ${u(8)} ${u(8)} / ${u(16)} ${u(16)}`;

/** The website's page frame: a green line with a saffron one inside it, faded a little, laid over everything. */
function DoubleFrame() {
  return (
    <div
      aria-hidden
      style={{ position: "absolute", inset: u(10), border: `${u(2)} solid var(--w-accent2)`, outline: `${u(1)} solid var(--w-accent)`, outlineOffset: u(-7), opacity: 0.6, pointerEvents: "none" }}
    />
  );
}

/** The two-line card of the website: a green keyline, a gap, a saffron keyline and the cream surface inside. */
function Card({ style, children, innerStyle }: { style: CSSProperties; children?: ReactNode; innerStyle?: CSSProperties }) {
  return (
    <div style={{ position: "absolute", border: `${u(2)} solid var(--w-accent2)`, padding: u(8), ...style }}>
      <div style={{ width: "100%", height: "100%", boxSizing: "border-box", border: `${u(1)} solid var(--w-accent)`, background: "var(--w-surface)", ...innerStyle }}>{children}</div>
    </div>
  );
}

function Cover(p: KankotriCoverProps) {
  const t = siteStrings(p.locale);
  // The invitation is as long as the couple wrote it: a little smaller for longer texts so it stays below the card.
  const n = p.invitation.length;
  const inviteSize = n <= 300 ? 12.5 : n <= 450 ? 11 : 10;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: `${BANDHANI}, var(--w-bg)`, color: "var(--w-text)", fontFamily: "var(--w-font-body)", fontSize: u(16), lineHeight: 1.5 }}>
      <Card style={{ left: u(16), right: u(16), top: u(40), boxSizing: "border-box", height: u(582) }} innerStyle={{ padding: `${u(56)} ${u(24)}`, textAlign: "center" }}>
        <GaneshMark className="mx-auto" />
        {/* The website prints this Gujarati invocation in every language. */}
        <p lang="gu" style={{ margin: `${u(16)} 0 0`, fontSize: u(14), lineHeight: `${u(20)}`, color: ACCENT_TEXT }}>॥ શ્રી ગણેશાય નમઃ ॥</p>
        <p style={{ margin: `${u(40)} 0 0`, fontSize: u(14), lineHeight: `${u(20)}`, color: "var(--w-muted)" }}>{t.invite}</p>
        <h1 style={{ margin: `${u(32)} 0 0`, fontFamily: "var(--w-font-display)", fontWeight: 400, fontSize: `calc(48 * var(--k-u) * var(--w-scale))`, lineHeight: 1.25, color: "var(--w-text)" }}>
          {p.groom}
          <span style={{ display: "block", margin: `${u(8)} auto`, fontFamily: "var(--w-font-script)", fontSize: u(24), lineHeight: `${u(32)}`, color: ACCENT_TEXT }}>{t.weds}</span>
          {p.bride}
        </h1>
        <div style={{ display: "flex", alignItems: "center", gap: u(12), maxWidth: u(320), margin: `${u(40)} auto 0`, color: "var(--w-accent2)" }}>
          <span style={{ flex: 1, height: u(1), background: "currentColor", opacity: 0.5 }} />
          <span style={{ fontFamily: "var(--w-font-display)", fontSize: u(18), lineHeight: `${u(28)}` }}>{p.date}</span>
          <span style={{ flex: 1, height: u(1), background: "currentColor", opacity: 0.5 }} />
        </div>
        <p style={{ margin: `${u(8)} 0 0`, fontSize: u(14), lineHeight: `${u(20)}`, color: "var(--w-muted)" }}>{p.city}</p>
      </Card>
      {/* The two-page card has no other place for the invitation wording (the booklet carries it on page 2): it sits on the ground below the card. */}
      {p.format === "two" && p.invitation && (
        <p style={{ position: "absolute", left: "50%", bottom: u(30), width: u(440), margin: 0, transform: "translateX(-50%)", textAlign: "center", fontSize: u(inviteSize), lineHeight: 1.6, color: "var(--w-text)" }}>{p.invitation}</p>
      )}
      <DoubleFrame />
    </div>
  );
}

/** Bandhani ground, the double frame and the keylined cream card the text sits on. */
function Frame({ page }: { page: number }) {
  // The cover replaces page 0 of the two-page card and the booklet, so a Frame on page 0 is the single-page card, which holds everything.
  const inset = page === 0 ? "8.5% 11% 7.5%" : "10% 11% 9%";
  const card: CSSProperties = { left: u(16), right: u(16), top: page === 0 ? u(24) : u(32), bottom: page === 0 ? u(24) : u(32) };
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: `${BANDHANI}, var(--w-bg)` }}>
      {/* `w-accent-text` (the Ganesh mark) reads --w-accent-strong, which only the website's root defines. The page's `:lang(gu|hi)` rule gives every element its own font, so the fonts are set on `.k-inner *`. */}
      <style>{`.k-root{--w-accent-strong:${ACCENT_TEXT}}.k-inner *{font-family:var(--w-font-body)}.k-inner .k-display{font-family:var(--w-font-display)}.k-inner .k-script{font-family:var(--w-font-script)}.k-inner{inset:${inset}}.k-accent{color:${ACCENT_TEXT}}.k-rule{background:linear-gradient(90deg,var(--w-accent),var(--w-accent2));opacity:0.7;width:34%}`}</style>
      <Card style={card} />
      <DoubleFrame />
    </div>
  );
}

/** The Ganesh mark and the Gujarati invocation, as at the head of the website. */
function Invocation() {
  return (
    <>
      <span style={{ display: "block", width: "2.7em", height: "2.7em", flexShrink: 0 }}>
        <GaneshMark className="size-full" />
      </span>
      <p lang="gu" style={{ fontSize: "0.9em", marginTop: "0.35em", color: ACCENT_TEXT }}>॥ શ્રી ગણેશાય નમઃ ॥</p>
    </>
  );
}

/** A bandhani dot: a saffron dot with a green ring. */
function Marker() {
  return <span style={{ display: "block", width: "0.7em", height: "0.7em", margin: "0.3em 0.15em 0", borderRadius: "50%", background: "var(--w-accent)", boxShadow: "0 0 0 0.35mm var(--w-surface), 0 0 0 0.7mm var(--w-accent2)" }} />;
}

/** Like the website's card: a green keyline, a gap, a saffron keyline, then the white tile for the code. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ border: "0.45mm solid var(--w-accent2)", padding: "0.9mm", background: "var(--w-surface)" }}>
        <div style={{ border: "0.25mm solid var(--w-accent)" }}>
          <div className="k-qr" style={{ aspectRatio: "1", background: "#fff", padding: "1.4mm" }} dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
      </div>
      {caption}
    </div>
  );
}

export const kesariyaKankotri: KankotriStyle = {
  match: (c) => c.base === "kesariya",
  Cover,
  Pages: (p) => fullPages(p, <Cover {...p} />, kesariyaKankotri),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "k-display",
};
