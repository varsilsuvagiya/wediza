import type { CSSProperties, ReactNode } from "react";
import { siteStrings } from "../../engine/strings";
import { tr } from "../../engine/style";
import { kankotriStrings } from "../../kankotri/strings";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { ART } from "./art";
import { dakshinPages } from "./kankotri-pages";
import { dakshinStrings } from "./strings";
import { dakshinTraditional } from "./traditional";

/**
 * Dakshin Kankotri. The cover is the website hero rebuilt for print: the watercolour arch with the temple bells, Ganesha
 * and his invocation, the shloka card, the family's words, and the names with their parents, in the same fonts, colours
 * and positions (sizes are `--k-u` / `--k-vw` units, see KankotriCoverProps). The inner pages are the website's gate
 * paper: cream with the watercolour roses in the corners, under a soft card that holds the text. Programme markers are
 * the website's own illustrated icons (haldi bowl, mehendi hands, dhol, kalash), the header is its Ganesha and pill.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const vw = (n: number) => `calc(${n} * var(--k-vw))`;

const DEEP = "color-mix(in oklab, var(--w-accent2) 78%, black)";
const SOFT = "color-mix(in oklab, var(--w-text) 80%, transparent)";
const RULE = "color-mix(in oklab, var(--w-line) 60%, transparent)";
const SHADOW = "0 20px 60px -20px rgb(122 21 38 / 0.25)";
const PAPER = "#f9f8f2";

/** The website's four hanging temple bells: [side, rope px, bell px]. */
const BELLS = [
  ["left", 64, 40],
  ["left", 40, 32],
  ["right", 48, 36],
  ["right", 80, 40],
] as const;

function Bell({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false" style={{ display: "block", width: u(size), height: u(size), color: "#b45309", filter: `drop-shadow(0 ${u(2)} ${u(3)} rgb(0 0 0 / 0.18))` }}>
      <rect x="11.25" y="1" width="1.5" height="4" rx="0.5" />
      <path d="M12 5C8.134 5 5 8.134 5 12v4h14v-4c0-3.866-3.134-7-7-7Z" />
      <path d="M4 16.5c0-.276.224-.5.5-.5h15c.276 0 .5.224.5.5V18H4v-1.5Z" />
      <circle cx="12" cy="20" r="2" />
    </svg>
  );
}

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const s = dakshinStrings[p.locale];
  const weds = siteStrings(p.locale).weds;
  // The website prints the couple's own invitation, or its own request line when there is none.
  const invitation = tr(p.data.invitation, p.locale) || s.requestHonor;
  // The website sets the groom first whatever the order of the invitation.
  const name: CSSProperties = { margin: 0, color: "var(--w-accent)", filter: `drop-shadow(0 ${u(1)} ${u(1)} rgb(0 0 0 / 0.08))`, fontFamily: "var(--w-font-script)", fontSize: vw(16), lineHeight: 1.05, overflowWrap: "anywhere" };
  const parents: CSSProperties = { margin: `${u(8)} 0 0`, color: SOFT, fontSize: u(14.4), fontWeight: 500, lineHeight: 1.6 };
  const group = (side: "left" | "right") => (
    <div style={{ display: "flex", alignItems: "flex-start", gap: u(16) }}>
      {BELLS.filter((b) => b[0] === side).map(([, rope, size], i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: u(2), height: u(rope), background: "rgb(180 83 9 / 0.4)" }} />
          <Bell size={size} />
        </div>
      ))}
    </div>
  );
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: `${u(48)} ${u(24)} 0`,
        boxSizing: "border-box",
        background: "var(--w-bg)",
        color: "var(--w-text)",
        fontFamily: "var(--w-font-body)",
        fontSize: u(16),
        lineHeight: 1.5,
      }}
    >
      {/* The website's hero is 1126 px tall at this width and its painting is fitted to that height. */}
      <div aria-hidden style={{ position: "absolute", left: 0, top: 0, width: "100%", height: u(1126.4), background: `url(${ART}/welcome-bg.webp) center / cover` }}>
        <div style={{ position: "absolute", inset: 0, background: "color-mix(in oklab, var(--w-bg) 10%, transparent)" }} />
      </div>
      <div aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, zIndex: 20, display: "flex", justifyContent: "space-between", padding: `0 ${u(16)}` }}>
        {group("left")}
        {group("right")}
      </div>
      <div style={{ position: "relative", zIndex: 11, width: "100%", marginTop: u(48), display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <img src={`${ART}/ganesh.webp`} width={256} height={373} alt="" style={{ display: "block", height: u(80), width: "auto", filter: `drop-shadow(0 ${u(4)} ${u(6)} rgb(0 0 0 / 0.12))` }} />
        <p
          style={{
            display: "inline-block",
            margin: `${u(12)} 0 0`,
            padding: `${u(6)} ${u(24)}`,
            border: `${u(1)} solid color-mix(in oklab, var(--w-line) 60%, transparent)`,
            borderRadius: 999,
            background: "color-mix(in oklab, var(--w-bg) 90%, transparent)",
            boxShadow: `0 ${u(1)} ${u(2)} rgb(0 0 0 / 0.05)`,
            color: DEEP,
            fontFamily: "var(--w-font-display)",
            fontSize: u(12),
            fontWeight: 700,
            letterSpacing: p.locale === "en" ? "0.25em" : undefined,
          }}
        >
          {s.invocation}
        </p>
        {p.blessing && (
          // The website blurs the painting behind this card; blur is left out for print.
          <div style={{ maxWidth: u(512), margin: `${u(16)} 0 0`, padding: u(20), border: `${u(2)} solid var(--w-line)`, borderRadius: u(16), background: "color-mix(in oklab, var(--w-bg) 95%, transparent)", boxShadow: SHADOW }}>
            <p lang="sa" style={{ margin: 0, color: DEEP, fontFamily: "var(--w-font-display)", fontSize: u(16.8), fontWeight: 700, lineHeight: 1.8, whiteSpace: "pre-line" }}>{p.blessing}</p>
          </div>
        )}
        <p style={{ maxWidth: `min(${u(448)}, ${vw(68)})`, margin: `${u(24)} 0 0`, padding: `0 ${u(16)}`, color: SOFT, fontSize: u(16), lineHeight: 1.6, whiteSpace: "pre-line" }}>{invitation}</p>
        <div style={{ marginTop: u(24), display: "flex", flexDirection: "column", alignItems: "center" }}>
          <p style={name}>{p.groom}</p>
          {p.groomParents && <p style={parents}>{s.sonOf} {p.groomParents}</p>}
        </div>
        <div style={{ margin: `${u(12)} 0`, display: "flex", alignItems: "center", justifyContent: "center", gap: u(12) }}>
          <span style={{ width: u(40), height: u(1), background: RULE }} />
          <em style={{ color: "var(--w-accent2)", fontFamily: "var(--w-font-script)", fontSize: u(28) }}>{weds}</em>
          <span style={{ width: u(40), height: u(1), background: RULE }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <p style={name}>{p.bride}</p>
          {p.brideParents && <p style={parents}>{s.daughterOf} {p.brideParents}</p>}
        </div>
      </div>
    </div>
  );
}

/**
 * One floral band cut from the gate paper (gate-bg.webp, 1024 x 1024): source rows [y0, y1] across its width, laid over
 * the full page width and faded out on its inner edge so it melts into the plain paper.
 */
function Band({ y0, y1, bottom }: { y0: number; y1: number; bottom?: boolean }) {
  const [x0, x1] = [40, 985];
  const s = 559 / (x1 - x0);
  const fade = bottom ? "linear-gradient(to top,#000 78%,transparent)" : "linear-gradient(#000 78%,transparent)";
  return (
    <div aria-hidden style={{ position: "absolute", left: 0, right: 0, [bottom ? "bottom" : "top"]: 0, height: u((y1 - y0) * s), overflow: "hidden", WebkitMaskImage: fade, maskImage: fade }}>
      <img src={`${ART}/gate-bg.webp`} alt="" style={{ position: "absolute", maxWidth: "none", width: u(1024 * s), left: u(-x0 * s), top: u(-y0 * s) }} />
    </div>
  );
}

/** Cream paper with the gate's watercolour roses at head and foot, and a soft card for the text. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: PAPER }}>
      <style>{`
        .k-inner{font-weight:500}
        .k-script{color:var(--w-accent)}
        .k-display{color:${DEEP}}
        .k-inner{inset:8.4% 11.4%;font-size:1.06em}
        .k-root:not(:has(.k-page + .k-page)) .k-inner{font-size:1em}
        .k-muted{color:#6a3f46}
        .k-rule{background:linear-gradient(90deg,transparent,var(--w-accent2),transparent);opacity:.7;height:0.3mm}
        .k-events td{border-bottom-color:color-mix(in oklab,var(--w-line) 90%,var(--w-accent2))}
      `}</style>
      <Band y0={30} y1={430} />
      <Band y0={600} y1={995} bottom />
      <div style={{ position: "absolute", inset: "5.2% 6.4%", border: `${u(2)} solid var(--w-line)`, borderRadius: u(16), background: "color-mix(in oklab, var(--w-bg) 94%, transparent)", boxShadow: SHADOW }} />
    </div>
  );
}

/** Ganesha above the website's invocation pill (its words in the card's language). */
function Invocation({ text }: { text: string; groom: string; bride: string }) {
  const locale = (["en", "gu", "hi"] as const).find((l) => kankotriStrings[l].invocation === text);
  const pill = locale ? dakshinStrings[locale].invocation : text;
  return (
    <>
      <img src={`${ART}/ganesh.webp`} alt="" style={{ display: "block", height: "4.4em", width: "auto" }} />
      <p style={{ margin: "0.5em 0 0", padding: "0.3em 1.2em", border: "0.25mm solid var(--w-line)", borderRadius: 999, background: "color-mix(in oklab, var(--w-bg) 90%, transparent)", color: DEEP, fontFamily: "var(--w-font-display)", fontSize: "0.72em", fontWeight: 700, letterSpacing: locale === "en" ? "0.25em" : undefined }}>{pill}</p>
    </>
  );
}

/** The website's illustrated icon for the celebration (its own mapping of kinds to artwork). */
function Marker({ kind }: { kind: string }) {
  const art = kind === "haldi" ? "haldi" : kind === "mehndi" ? "mehndi" : kind === "garba" || kind === "sangeet" ? "sangeet" : "wedding";
  return (
    <div aria-hidden style={{ width: "1.9em", height: "1.9em", overflow: "hidden", borderRadius: "50%", border: "0.25mm solid var(--w-line)", boxSizing: "border-box", background: "#fff" }}>
      <img src={`${ART}/dress-${art}.webp`} alt="" style={{ display: "block", width: "122%", maxWidth: "none", margin: "-11%" }} />
    </div>
  );
}

/** The QR on a white card (quiet zone kept) with a thin border. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <>
      <div style={{ background: "#fff", padding: "5%", width: "84%", margin: "0 auto", border: "0.3mm solid var(--w-line)", borderRadius: "1mm" }}>
        <div className="k-qr" dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </>
  );
}

export const dakshinKankotri: KankotriStyle = {
  match: (c) => c.base === "dakshin" || c.sections.find((s) => s.key === "hero")?.variant === "dakshin",
  Cover,
  Pages: (p) => dakshinPages(p, <Cover {...p} />),
  Frame,
  Invocation,
  Marker,
  Qr,
  Traditional: dakshinTraditional,
};
