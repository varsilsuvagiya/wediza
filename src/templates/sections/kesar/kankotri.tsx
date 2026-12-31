import type { CSSProperties, ReactNode } from "react";
import { kankotriStrings } from "../../kankotri/strings";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { ART } from "./art";
import { eventArt, kesarStrings, type EventArt } from "./strings";
import { kesarPages } from "./kankotri-pages";
import { kesarTraditional } from "./traditional";

/**
 * Kesar Kankotri. The cover is the website hero rebuilt for print: the painted courtyard with Ganesh above, the
 * invitation line, then the groom and the bride with their parents, in the same fonts, colours and positions (sizes
 * are `--k-u` units, see KankotriCoverProps). The inner pages keep the same courtyard painting (its florals frame the
 * edges, the centre is clear cream) with the website's Ganesh header, its illustrated couples on their event scenes as
 * the programme markers, and rose and gold ink.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

const F_SERIF = `var(--wf-cormorant), var(--w-font-body)`;
const F_SCRIPT = `var(--wf-great-vibes), var(--w-font-script)`;
const ROSE_DEEP = "#931f36";
const ROSE = "#cc3352";
const INK = "#3c2c20";
const GOLD = "#cb994d";

/* eslint-disable @next/next/no-img-element -- printed by Chromium */
function Cover(p: KankotriCoverProps) {
  const s = kesarStrings[p.locale];
  // The website sets the groom first whatever the order of the invitation.
  const name: CSSProperties = { margin: 0, color: ROSE, fontFamily: F_SCRIPT, fontWeight: 400, fontSize: u(72), lineHeight: 1, overflowWrap: "anywhere" };
  const parents: CSSProperties = { margin: `${u(12)} 0 0`, color: "rgb(60 44 32 / 0.8)", fontFamily: F_SERIF, fontSize: u(16) };
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#f9f6f1", color: INK, fontFamily: F_SERIF, fontSize: u(16), lineHeight: 1.5 }}>
      <img src={`${ART}/hero.webp`} alt="" width={1080} height={1920} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div aria-hidden style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgb(249 244 236 / 0.3), transparent 60%)" }} />
      <div style={{ position: "relative", zIndex: 11, height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", padding: `${u(48)} ${u(24)} 0`, textAlign: "center" }}>
        <div style={{ color: ROSE_DEEP }}>
          <img src={`${ART}/ganesh.webp`} alt="" width={96} height={96} style={{ display: "block", margin: "0 auto", width: u(96), height: u(96), objectFit: "contain", filter: `drop-shadow(0 ${u(4)} ${u(3)} rgb(0 0 0 / 0.07)) drop-shadow(0 ${u(2)} ${u(2)} rgb(0 0 0 / 0.06))` }} />
          <p style={{ margin: `${u(8)} 0 0`, fontFamily: F_SERIF, fontSize: u(18), lineHeight: u(28), fontStyle: "italic" }}>{s.ganesh}</p>
        </div>
        <p style={{ margin: `${u(32)} 0 0`, maxWidth: u(448), color: ROSE_DEEP, fontFamily: F_SERIF, fontSize: u(16) }}>{s.inviteLine}</p>
        <p style={{ ...name, marginTop: u(24) }}>{p.groom}</p>
        {p.groomParents && <p style={parents}>{s.sonOf} {p.groomParents}</p>}
        <p style={{ margin: `${u(20)} 0 0`, color: ROSE_DEEP, fontFamily: F_SCRIPT, fontWeight: 400, fontSize: u(30), fontStyle: "italic" }}>{s.with}</p>
        <p style={{ ...name, marginTop: u(8) }}>{p.bride}</p>
        {p.brideParents && <p style={parents}>{s.daughterOf} {p.brideParents}</p>}
      </div>
    </div>
  );
}

/** The same painted courtyard as the cover, with the same soft fade at the top. */
function Frame() {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: "#f9f6f1" }}>
      <style>{`
        .k-inner{font-weight:500}
        .k-script{color:${ROSE}}
        .k-accent{color:${ROSE_DEEP}}
        .k-muted{color:#5d4a3d}
        .k-inner:has(.k-events):not(:has(.k-rule)){font-size:1.01em}.k-inner{inset:8.5% 12.5% 10%;font-size:1.06em}
        .k-root:not(:has(.k-page + .k-page)) .k-inner{font-size:1em}
        .k-rule{background:linear-gradient(90deg,transparent,${GOLD},transparent);opacity:1;height:0.3mm}
        .k-events td{border-bottom-color:rgba(203,153,77,.5)}
      `}</style>
      <img src={`${ART}/hero.webp`} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgb(249 244 236 / 0.3), transparent 60%)" }} />
    </div>
  );
}

/** Ganesh and the website's invocation line (its words in the card's language). */
function Invocation({ text }: { text: string; groom: string; bride: string }) {
  const locale = (["en", "gu", "hi"] as const).find((l) => kankotriStrings[l].invocation === text);
  return (
    <>
      <img src={`${ART}/ganesh.webp`} alt="" style={{ display: "block", width: "4.4em", height: "4.4em", objectFit: "contain", filter: "drop-shadow(0 0.15em 0.12em rgb(0 0 0 / 0.1))" }} />
      <p style={{ margin: "0.3em 0 0", color: ROSE_DEEP, fontStyle: "italic", fontSize: "1.1em" }}>{locale ? kesarStrings[locale].ganesh : text}</p>
    </>
  );
}

/** A round portrait of the website's illustrated couple on the scene of the celebration (its own mapping of kinds). */
function Marker({ kind }: { kind: string }) {
  const art: EventArt = eventArt(kind);
  return (
    <div aria-hidden style={{ position: "relative", width: "2.1em", height: "2.1em", overflow: "hidden", borderRadius: "50%", border: `0.3mm solid ${GOLD}`, boxSizing: "border-box", background: "#3c2c20" }}>
      <img src={`${ART}/bg-${art}.webp`} alt="" style={{ position: "absolute", maxWidth: "none", width: "100%", left: 0, top: "-30%" }} />
      <img src={`${ART}/couple-${art}.webp`} alt="" style={{ position: "absolute", maxWidth: "none", width: "112%", left: "-6%", top: "6%" }} />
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

export const kesarKankotri: KankotriStyle = {
  match: (c) => c.base === "kesar" || c.sections.find((s) => s.key === "hero")?.variant === "kesar",
  Cover,
  Pages: (p) => kesarPages(p, <Cover {...p} />),
  Frame,
  Invocation,
  Marker,
  Qr,
  Traditional: kesarTraditional,
};
