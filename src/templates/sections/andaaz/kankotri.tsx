import type { CSSProperties, ReactNode } from "react";
import { tr } from "../../engine/style";
import { fullPages } from "../../kankotri/full-pages";
import type { KankotriCoverProps, KankotriStyle } from "../extension";
import { andaazTraditional } from "./traditional";

/**
 * Andaaz Kankotri (a Muslim housewarming invitation). The cover is the website hero rebuilt for print: the still of the opening
 * curtain-and-doorway film under its pale wash, the crystal chandelier hanging from the top edge, the kicker and the event name in
 * brush script (sizes are `--k-u` / `--k-vw` units, see KankotriCoverProps). The inner pages are the website's invitation section:
 * antique paper with the sepia bouquet washed behind the text, the gold doorway frame of the gate card and the chandelier as header.
 * The header is the Arabic Bismillah (set in the system's Arabic font, there is none bundled), not Ganesh.
 *
 * Notes: the website hero's kicker is fixed English text, even on the Gujarati and Hindi sites, so the cover prints it as is. The title
 * is the first event's name in the card's language (as on the website, "Celebration" when there is no event). The scroll cue (a mouse
 * icon) is not printed.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const vw = (n: number) => `calc(${n} * var(--k-vw))`;

const ART = "/templates/andaaz";
const F_SANS = `"Andaaz Montserrat", Montserrat, var(--wf-hind-vadodara), var(--wf-hind), sans-serif`;
const F_BRUSH = `"Andaaz Alex Brush", var(--wf-noto-serif-gujarati), var(--wf-noto-serif-devanagari), cursive`;
const F_ARABIC = `"Noto Naskh Arabic", "Amiri", "Scheherazade New", "Traditional Arabic", serif`;
const BROWN = "#795707";

/** The hero's still, held on the last frame of the film (fragment `#t=`); the plain tone shows while it loads. */
const FILM = `${ART}/door.mp4#t=11.1`;

function Cover(p: KankotriCoverProps) {
  const title = tr(p.data.events[0]?.name, p.locale) || "Celebration";
  const abs: CSSProperties = { position: "absolute", inset: 0 };
  return (
    <div className="kz-cover" style={{ ...abs, overflow: "hidden", background: "#eee7d7" }}>
      {/* the site-wide :lang() font rule would otherwise replace the fonts of every element that sets none of its own */}
      <style>{`.kz-cover * { font-family: inherit; }`}</style>
      <video src={FILM} muted playsInline preload="auto" aria-hidden style={{ ...abs, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", background: "#eee7d7" }} />
      <div aria-hidden style={{ ...abs, background: "linear-gradient(180deg, rgb(250 246 236 / 0.08), rgb(250 246 236 / 0.24))" }} />
      {/* eslint-disable-next-line @next/next/no-img-element -- printed by Chromium */}
      <img src={`${ART}/chandelier.png`} alt="" style={{ position: "absolute", left: "50%", top: 0, transform: "translateX(-50%)", width: u(245), filter: `drop-shadow(0 ${u(8)} ${u(12)} rgb(84 62 18 / 0.13))` }} />
      <div style={{ position: "absolute", left: u(24), right: u(24), top: "43%", textAlign: "center", color: "#555149", fontFamily: F_SANS }}>
        <p style={{ margin: "0 auto", maxWidth: u(288), color: "#8d887d", fontSize: u(15.2), fontWeight: 700, letterSpacing: "0.13em", lineHeight: 2, textTransform: "uppercase" }}>Celebrating a new beginning</p>
        <p style={{ margin: "0 auto", maxWidth: "100%", color: "#625c50", fontFamily: F_BRUSH, fontWeight: 400, fontSize: vw(14), lineHeight: 0.9, overflowWrap: "anywhere" }}>{title}</p>
      </div>
    </div>
  );
}

/** The sepia bouquet washed behind the text, as in the website's invitation section, and the paper it lies on. */
function Frame({ bare }: { page?: number; bare?: boolean }) {
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, backgroundColor: "#f7f1e5", backgroundImage: `linear-gradient(rgb(255 250 240 / 0.78), rgb(255 250 240 / 0.78)), url(${ART}/paper.jpg)`, backgroundSize: "100% 100%", backgroundPosition: "center" }}>
      <style>{`
        .k-root { --w-font-body: ${F_SANS} !important; }
        .k-page { color: #35312b; }
        .k-inner { inset: 15% 12% 11%; }
        .k-accent { color: ${BROWN}; }
        .k-muted { color: #6b665f; }
        .k-rule { background: linear-gradient(90deg, transparent, #c5a358, transparent); opacity: 1; width: 40%; }
        .k-events td { border-bottom: 0.2mm solid #ddcfae; }
        /* the hosts are joined by the website's gold "&", not by the engine's "weds" (the programme title is the other accent heading) */
        ${bare ? `.k-accent.k-display[style*="0.2em 0"] { font-size: 0 !important; letter-spacing: 0 !important; line-height: 1; } .k-accent.k-display[style*="0.2em 0"]::after { content: "&"; font-family: var(--w-font-display); font-style: italic; font-size: 1.7rem; color: #c5a358; text-transform: none; }` : `.k-accent.k-display:not([lang]):not(:has(+ .k-events)) { font-size: 0 !important; letter-spacing: 0 !important; line-height: 1; } .k-accent.k-display:not([lang]):not(:has(+ .k-events))::after { content: "&"; font-family: var(--w-font-display); font-style: italic; font-size: 1.7rem; color: #c5a358; text-transform: none; }`}
        /* when the wedding data carries its own blessing (this template's is the Bismillah with its translation) it replaces the header */
        .kz-bis:has(~ p[lang]), .kz-bis:has(~ p[lang]) + .kz-bis-rule { display: none; }
        .kz-name { font-family: ${F_BRUSH}; color: #625c50; line-height: 1; font-size: 2.9em !important; }
      `}</style>
      <div style={{ position: "absolute", left: "50%", top: "50%", width: u(440), aspectRatio: "1", transform: "translate(-50%, -50%)", background: `url(${ART}/vintage-flowers.png) center / contain no-repeat`, opacity: 0.25 }} />
      {/* the gate card's doorway frame: a gold line with a dashed one inside it */}
      <div style={{ position: "absolute", inset: u(17), border: `${u(1)} solid rgb(197 163 88 / 0.68)`, borderRadius: u(15) }} />
      <div style={{ position: "absolute", inset: u(24), border: `${u(1)} dashed rgb(197 163 88 / 0.45)`, borderRadius: u(10) }} />
      {/* eslint-disable-next-line @next/next/no-img-element -- printed by Chromium */}
      <img src={`${ART}/chandelier.png`} alt="" style={{ position: "absolute", left: "50%", top: u(18), transform: "translateX(-50%)", width: u(104), filter: `drop-shadow(0 ${u(4)} ${u(6)} rgb(84 62 18 / 0.13))` }} />
    </div>
  );
}

/** The Bismillah over a fine gold rule. */
function Invocation() {
  return (
    <>
      <p className="kz-bis" lang="ar" dir="rtl" style={{ fontSize: "1.6em", lineHeight: 1.5, color: BROWN, fontFamily: F_ARABIC }}>
        بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
      </p>
      <div className="kz-bis-rule" style={{ width: "30%", height: "0.2mm", marginTop: "0.5em", background: "linear-gradient(90deg, transparent, #c5a358, transparent)" }} />
    </>
  );
}

/** The gold seal of the gate's key, small, at the start of each line of the programme. */
function Marker() {
  return <i style={{ display: "block", width: "0.95em", height: "0.95em", borderRadius: "50%", border: "0.25mm solid #fff", background: "radial-gradient(circle at 34% 28%, #e1bc47, #c59c27 72%)", boxShadow: "0 0 0 0.3mm rgb(229 199 113 / 0.4)" }} />;
}

/** The code on a white card inside the doorway frame (a gold line, a dashed one inside it). */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div>
      <div style={{ background: "#fff", border: "0.3mm solid rgb(197 163 88 / 0.8)", outline: "0.25mm dashed rgb(197 163 88 / 0.6)", outlineOffset: "-1.1mm", borderRadius: "2.2mm", padding: "2.4mm" }}>
        <div className="k-qr" style={{ aspectRatio: "1" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

export const andaazKankotri: KankotriStyle = {
  match: (c) => c.base === "andaaz" || c.sections.find((s) => s.key === "hero")?.variant === "andaaz",
  Cover,
  Pages: (p) =>
    fullPages(
      // the family lists carry "name|role" for each member
      { ...p, data: { ...p.data, families: p.data.families.map((f) => ({ ...f, members: f.members.map((m) => { const [n, r] = m.split("|").map((x) => x.trim()); return r ? `${n} (${r})` : n; }) })) } },
      <Cover {...p} />,
      { ...andaazKankotri, Frame: () => <Frame bare /> },
    ),
  Frame,
  Invocation,
  Marker,
  Qr,
  nameClass: "kz-name",
  Traditional: andaazTraditional,
};
