import type { CSSProperties, ReactNode } from "react";
import type { KankotriCoverProps, KankotriPagesProps, KankotriStyle } from "../sections/extension";
import { eventDateParts, longDate, safeUrl } from "../engine/style";
import { Monogram } from "../sections/shared";
import { KFit, kVirtualH } from "./fit";
import { siteStrings } from "../engine/strings";
import { tr } from "../engine/style";

/**
 * Mahal Kankotri. The cover is the first page of the website's storybook rebuilt for print: the dawn sky over the
 * lake palace, the marble balustrade and patterned floor, the marigold garland with brass lanterns, the blossom corners,
 * and the cusped jharokha card with Ganesh, the verse, the invitation, the names with their parents and the date,
 * in the same fonts, colours and positions (sizes are `--k-u` units, see KankotriCoverProps).
 * Inner pages use the garland, the blossom corners and a keyline on ivory paper, with brass lanterns as markers.
 * Left off the print, as they are controls: the page-turn arrow, the "swipe" hint and the page dots.
 */

/** `n` CSS px of the 559 px wide reference page, scaled to the real page. */
const u = (n: number) => `calc(${n} * var(--k-u))`;

/** The accent, deepened toward the text colour as the website's `w-accent-text` does. */
const ACCENT_TEXT = "color-mix(in oklab, var(--w-accent) 62%, var(--w-text))";
const mix = (a: string, pct: number, b: string) => `color-mix(in oklab, ${a} ${pct}%, ${b})`;

/** Marigold garland swags with hanging brass lanterns (the website's `Garland`). */
function Garland({ height }: { height: string }) {
  const lanterns = [14, 38, 62, 86];
  return (
    <svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden style={{ position: "absolute", left: 0, right: 0, top: 0, width: "100%", height, display: "block" }}>
      <path d="M-2 1 Q12 11 26 2 Q38 11 50 2 Q62 11 74 2 Q88 11 102 1" fill="none" stroke="#e39a3b" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="0.9 0.5" />
      <path d="M-2 0.5 Q12 8 26 1 Q38 8 50 1 Q62 8 74 1 Q88 8 102 0.5" fill="none" stroke={mix("var(--w-accent2)", 80, "#fff")} strokeWidth="1" strokeDasharray="0.7 0.6" />
      {lanterns.map((x) => (
        <g key={x}>
          <line x1={x} y1="5" x2={x} y2="14" stroke={mix("var(--w-accent)", 80, "#000")} strokeWidth="0.25" />
          <path d={`M${x - 1.6} 14.5h3.2l0.7 1.2v4l-0.7 1.4h-3.2l-0.7-1.4v-4z`} fill={mix("var(--w-accent)", 85, "#fff")} stroke={mix("var(--w-accent)", 70, "#000")} strokeWidth="0.2" />
          <rect x={x - 0.9} y="16" width="1.8" height="3" rx="0.4" fill="#ffe7a8" opacity="0.9" />
          <line x1={x} y1="21" x2={x} y2="23.5" stroke={mix("var(--w-accent)", 80, "#000")} strokeWidth="0.25" />
        </g>
      ))}
    </svg>
  );
}

/** Blossom cluster for the lower corners (the website's `Corner`). */
function Corner({ style }: { style: CSSProperties }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden style={{ position: "absolute", bottom: 0, display: "block", ...style }}>
      {[
        [26, 96, 15], [52, 104, 11], [16, 70, 10], [44, 80, 8], [74, 110, 9],
      ].map(([cx, cy, r], i) => (
        <g key={i}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx={cx} cy={cy - r * 0.55} rx={r * 0.42} ry={r * 0.62} transform={`rotate(${a} ${cx} ${cy})`} fill={i % 2 ? mix("var(--w-accent2)", 70, "#fff") : mix("var(--w-accent2)", 45, "#fff")} />
          ))}
          <circle cx={cx} cy={cy} r={r * 0.22} fill="var(--w-accent)" />
        </g>
      ))}
      {[[8, 92, -30], [36, 64, 20], [66, 96, -10], [90, 116, 30]].map(([x, y, rot], i) => (
        <ellipse key={i} cx={x} cy={y} rx="9" ry="3.6" transform={`rotate(${rot} ${x} ${y})`} fill={mix("#6f9a5e", 75, "var(--w-bg)")} />
      ))}
    </svg>
  );
}

/** The website's backdrop: sky, hills, lake palace, reflections, balustrade, floor, garland and corners. */
function Scene() {
  const line = (pct: number) => mix("var(--w-line)", pct, "var(--w-surface)");
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${mix("var(--w-accent2)", 22, "var(--w-bg)")} 0%, var(--w-bg) 34%, ${mix("var(--w-accent)", 14, "var(--w-bg)")} 47%, ${mix("#9aa6d6", 26, "var(--w-bg)")} 52%, ${mix("#9aa6d6", 14, "var(--w-bg)")} 63%, var(--w-surface) 70%, var(--w-bg) 100%)` }} />
      <svg viewBox="0 0 400 60" preserveAspectRatio="none" style={{ position: "absolute", left: 0, right: 0, top: "37%", width: "100%", height: "9%", display: "block" }}>
        <path d="M0 60V38c30-10 60-22 95-14s55 6 85-6 65-16 100-4 60 14 120 0V60z" fill={mix("#8f86b8", 30, "var(--w-bg)")} opacity="0.55" />
      </svg>
      <svg viewBox="0 0 400 80" preserveAspectRatio="xMidYMax meet" style={{ position: "absolute", left: 0, right: 0, top: "35%", width: "100%", height: "17%", display: "block" }}>
        <g fill={mix("var(--w-accent)", 30, "var(--w-surface)")} stroke={mix("var(--w-accent)", 70, "var(--w-surface)")} strokeWidth="0.7">
          <path d="M40 80V52h20v-8h6v-6a7 7 0 0 1 14 0v6h6v8h18v28z" />
          <path d="M104 80V44h10v-6l6-10 6 10v6h12V36a10 10 0 0 1 20 0v8h12v-6l6-10 6 10v6h10v36z" />
          <path d="M192 80V30h12v-8a14 14 0 0 1 28 0v8h12v50z" />
          <path d="M244 80V46h14v-6a8 8 0 0 1 16 0v6h16v-8l5-8 5 8v8h12v34z" />
          <path d="M312 80V54h16v-6a6 6 0 0 1 12 0v6h20v26z" />
        </g>
        <g fill={mix("var(--w-accent)", 62, "var(--w-surface)")}>
          {[60, 74, 112, 130, 148, 166, 204, 218, 232, 262, 280, 296, 324, 344].map((x) => (
            <rect key={x} x={x} y="62" width="4" height="9" rx="2" />
          ))}
        </g>
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: "52%", height: "12%", opacity: 0.5, background: `repeating-linear-gradient(180deg, transparent 0 ${u(7)}, ${mix("var(--w-surface)", 70, "transparent")} ${u(7)} ${u(8)})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: "64%", height: "9%" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "16%", background: line(55), boxShadow: `0 ${u(2)} 0 ${mix("var(--w-line)", 70, "transparent")}` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: "16%", bottom: "12%", background: `repeating-linear-gradient(90deg, ${line(45)} 0 ${u(10)}, transparent ${u(10)} ${u(22)})` }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: "14%", background: line(55) }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: "73%", bottom: 0, background: `radial-gradient(circle at 50% 50%, ${mix("var(--w-accent2)", 18, "transparent")} 0 ${u(6)}, transparent ${u(7)}) 0 0 / ${u(46)} ${u(46)}, linear-gradient(180deg, ${mix("var(--w-line)", 22, "var(--w-surface)")}, var(--w-bg))` }} />
      <Garland height="13%" />
      <Corner style={{ left: 0, height: "22%", width: "auto", aspectRatio: "1" }} />
      <Corner style={{ right: 0, height: "22%", width: "auto", aspectRatio: "1", transform: "scaleX(-1)" }} />
    </div>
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

/** Two short rules around a small diamond (the website's `Ornament`). */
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

/** One of the two people on the card: the name in script and "Son of / Daughter of ..." under it. */
function Person({ name, parents, prefix }: { name: string; parents: string; prefix: string }) {
  return (
    <div style={{ marginTop: u(8) }}>
      <p style={{ margin: 0, fontFamily: "var(--w-font-script)", fontSize: `calc(41.6 * var(--k-u) * var(--w-scale))`, lineHeight: 1.05 }}>{name}</p>
      {parents && <p style={{ margin: 0, fontSize: u(13.76), lineHeight: 1.375, color: "var(--w-muted)" }}>{prefix} {parents}</p>}
    </div>
  );
}

function Cover(p: KankotriCoverProps) {
  const t = siteStrings(p.locale);
  // The website's own wording: the couple's invitation, else their welcome line, else the stock invitation line.
  const invitation = tr(p.data.invitation, p.locale) || tr(p.data.welcome, p.locale) || t.invite;
  // The invitation is as long as the couple wrote it: a little smaller for longer texts so the card stays on the page.
  const n = invitation.length;
  const inviteSize = n <= 220 ? 16.32 : n <= 340 ? 14.5 : 13;
  // The booklet has the verse and the invitation on its second page, so its cover keeps to Ganesh, the names and the date.
  const wording = p.format === "two";
  const verse = (p.blessing ?? "").split("\n")[0];
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "var(--w-bg)", color: "var(--w-text)", fontFamily: "var(--w-font-body)", fontSize: u(16), lineHeight: 1.5 }}>
      <Scene />
      <div style={{ position: "absolute", left: "50%", top: "11%", width: u(352), transform: "translateX(-50%)", textAlign: "center" }}>
        <svg viewBox="0 0 200 46" aria-hidden style={{ display: "block", width: "100%" }}>
          <path
            d="M2 46V30C2 26 6 24 12 24c6-8 16-12 26-12 6-6 14-9 22-9 10 0 18-4 26-12h28c8 8 16 12 26 12 8 0 16 3 22 9 10 0 20 4 26 12 6 0 10 2 10 6v16z"
            style={{ fill: "var(--w-surface)", stroke: "var(--w-accent)", strokeWidth: 1.2 }}
          />
          <path d="M96 4l4-4 4 4-4 5z" style={{ fill: "var(--w-accent)" }} />
        </svg>
        <div style={{ marginTop: u(-1), borderWidth: `0 ${u(1.2)} ${u(1.2)}`, borderStyle: "solid", borderColor: "var(--w-accent)", background: "var(--w-surface)", padding: `${u(4)} ${u(20)} ${u(24)}`, boxShadow: `0 ${u(18)} ${u(40)} ${u(-24)} rgba(60,20,20,0.45)` }}>
          <div aria-hidden style={{ position: "absolute", left: u(8), right: u(8), top: "10%", bottom: u(8), border: `${u(1)} solid var(--w-line)`, borderTop: "none" }} />
          <div style={{ position: "relative" }}>
            <Ganesh style={{ width: u(44), height: u(44), margin: "0 auto" }} />
            {wording && verse && <p lang="sa" style={{ margin: `${u(8)} 0 0`, fontSize: u(13.12), lineHeight: 1.625, color: ACCENT_TEXT, whiteSpace: "pre-line" }}>{verse}</p>}
            <Diamond style={{ margin: `${u(12)} 0` }} />
            {/* The website's body text gets a 1.85 line height in Gujarati and Hindi (a global rule in sage.css), which the print repeats. */}
            {wording && invitation && <p style={{ margin: 0, fontFamily: "var(--w-font-body)", fontSize: u(inviteSize), lineHeight: p.locale === "en" ? 1.625 : 1.85, fontStyle: "italic" }}>{invitation}</p>}
            <Person name={p.groom} parents={p.groomParents} prefix={t.sonOf} />
            <p style={{ margin: `${u(4)} 0`, fontFamily: "var(--w-font-display)", fontSize: u(14), lineHeight: `${u(20)}` }}>{t.weds}</p>
            <Person name={p.bride} parents={p.brideParents} prefix={t.daughterOf} />
            {p.date && <p style={{ margin: `${u(12)} 0 0`, fontFamily: "var(--w-font-display)", fontSize: u(15.2), lineHeight: 1.05, letterSpacing: "0.025em" }}>{p.date}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Ivory paper with the garland and its lanterns at the head, blossoms in the lower corners and a fine keyline. */
function Frame({ page }: { page: number }) {
  // The cover replaces page 0 of the two-page card and the booklet, so a Frame on page 0 is the single-page card, which holds everything.
  const inset = page === 0 ? "11.5% 11% 8.5%" : "15% 12% 8.5%";
  return (
    <div aria-hidden style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${mix("var(--w-accent2)", 14, "var(--w-bg)")} 0%, var(--w-bg) 16%, var(--w-bg) 100%)` }}>
      {/* `w-accent-text` reads --w-accent-strong, which only the website's root defines. The page's `:lang(gu|hi)` rule gives every element its own font, so the fonts are set on `.k-inner *`. */}
      <style>{`.k-root{--w-accent-strong:${ACCENT_TEXT}}.k-inner *{font-family:var(--w-font-body)}.k-inner .k-display{font-family:var(--w-font-display)}.k-inner .k-script{font-family:var(--w-font-script)}.k-inner{inset:${inset}}.k-accent{color:${ACCENT_TEXT}}.k-rule{background:linear-gradient(90deg,transparent,var(--w-accent),transparent);opacity:1;width:46%}`}</style>
      <div style={{ position: "absolute", left: u(14), right: u(14), top: u(14), bottom: u(14), border: `${u(1.2)} solid var(--w-accent)`, opacity: 0.55 }} />
      <div style={{ position: "absolute", left: u(20), right: u(20), top: u(20), bottom: u(20), border: `${u(1)} solid var(--w-line)` }} />
      <Garland height="10%" />
      <Corner style={{ left: u(14), bottom: u(14), height: "11%", width: "auto", aspectRatio: "1" }} />
      <Corner style={{ right: u(14), bottom: u(14), height: "11%", width: "auto", aspectRatio: "1", transform: "scaleX(-1)" }} />
    </div>
  );
}

/** The Ganesh mark the website's invitation page opens with. */
function Invocation() {
  return <Ganesh style={{ width: "2.6em", height: "2.6em", flexShrink: 0 }} />;
}

/** A brass lantern, as hung from the website's garland. */
function Marker() {
  return (
    <svg viewBox="-2.4 13.4 4.8 9" aria-hidden style={{ display: "block", width: "0.85em", height: "1.6em", margin: "0.05em 0.15em 0" }}>
      <line x1="0" y1="13.4" x2="0" y2="14.5" stroke={mix("var(--w-accent)", 80, "#000")} strokeWidth="0.25" />
      <path d="M-1.6 14.5h3.2l0.7 1.2v4l-0.7 1.4h-3.2l-0.7-1.4v-4z" fill={mix("var(--w-accent)", 85, "#fff")} stroke={mix("var(--w-accent)", 70, "#000")} strokeWidth="0.2" />
      <rect x="-0.9" y="16" width="1.8" height="3" rx="0.4" fill="#ffe7a8" opacity="0.9" />
    </svg>
  );
}

/** A keylined white tile with the card's diamond on top. */
function Qr({ svg, caption }: { svg: string; caption: ReactNode }) {
  return (
    <div style={{ position: "relative", paddingTop: "0.8mm" }}>
      <span aria-hidden style={{ position: "absolute", top: "-0.4mm", left: "50%", width: "1.8mm", height: "1.8mm", marginLeft: "-0.9mm", transform: "rotate(45deg)", background: "var(--w-accent)" }} />
      <div style={{ border: "0.3mm solid var(--w-accent)", padding: "0.9mm", background: "var(--w-surface)" }}>
        <div className="k-qr" style={{ aspectRatio: "1", background: "#fff", padding: "1.4mm" }} dangerouslySetInnerHTML={{ __html: svg }} />
      </div>
      {caption}
    </div>
  );
}

/* ───────────────────────── the "full invitation": the website's storybook, page by page ───────────────────────── */

/** Words only the printed card needs. gu/hi are drafts for review. */
const PRINT_COPY = {
  en: { scanRsvp: "Scan to reply and see the full invitation online", scanMap: "Scan for directions" },
  gu: { scanRsvp: "જવાબ આપવા અને પૂરું આમંત્રણ જોવા સ્કેન કરો", scanMap: "રસ્તા માટે સ્કેન કરો" },
  hi: { scanRsvp: "उत्तर देने और पूरा निमंत्રण देखने के लिए स्कैन करें", scanMap: "रास्ते के लिए स्कैन करें" },
} as const;

const F = { display: "var(--w-font-display)", script: "var(--w-font-script)", body: "var(--w-font-body)" };

/** One storybook page: the scene, then the content on a 559 px wide page (`--k-u` is 1px inside). */
function SPage({ size, children }: { size: KankotriPagesProps["size"]; children: ReactNode }) {
  return (
    <KFit size={size}>
      <div className="k-root" style={{ "--k-u": "1px", position: "absolute", inset: 0, overflow: "hidden", background: "var(--w-bg)", color: "var(--w-text)", fontFamily: F.body, fontSize: 16, lineHeight: 1.5, textAlign: "center" } as CSSProperties}>
        <Scene />
        {children}
      </div>
    </KFit>
  );
}

/** The website's `ArchCard`: cusped arch over a framed panel. */
function Arch({ title, script, top = 87, children }: { title?: string; script?: boolean; top?: number; children: ReactNode }) {
  return (
    <div style={{ position: "absolute", left: "50%", top, width: 352, transform: "translateX(-50%)" }}>
      <svg viewBox="0 0 200 46" aria-hidden style={{ display: "block", width: "100%" }}>
        <path d="M2 46V30C2 26 6 24 12 24c6-8 16-12 26-12 6-6 14-9 22-9 10 0 18-4 26-12h28c8 8 16 12 26 12 8 0 16 3 22 9 10 0 20 4 26 12 6 0 10 2 10 6v16z" style={{ fill: "var(--w-surface)", stroke: "var(--w-accent)", strokeWidth: 1.2 }} />
        <path d="M96 4l4-4 4 4-4 5z" style={{ fill: "var(--w-accent)" }} />
      </svg>
      <div style={{ marginTop: -1, borderWidth: "0 1.2px 1.2px", borderStyle: "solid", borderColor: "var(--w-accent)", background: "var(--w-surface)", padding: "4px 20px 24px", boxShadow: "0 18px 40px -24px rgba(60,20,20,0.45)", position: "relative" }}>
        <div aria-hidden style={{ position: "absolute", left: 8, right: 8, top: "10%", bottom: 8, border: "1px solid var(--w-line)", borderTop: "none" }} />
        {title && <h2 style={{ position: "relative", margin: "0 0 12px", fontWeight: 400, fontFamily: script ? F.script : F.display, fontSize: script ? 35.2 : "calc(30.4px * var(--w-scale))", lineHeight: 1, textTransform: script ? undefined : "uppercase" }}>{title}</h2>}
        <div style={{ position: "relative" }}>{children}</div>
      </div>
    </div>
  );
}

const muted: CSSProperties = { color: "var(--w-muted)" };

function QrTile({ svg, size, caption }: { svg: string; size: number; caption: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 14 }}>
      <div style={{ border: "1.2px solid var(--w-accent)", padding: 4, background: "var(--w-surface)" }}>
        <div style={{ width: size, height: size, background: "#fff", padding: 8 }} dangerouslySetInnerHTML={{ __html: svg.replace("<svg", '<svg style="display:block;width:100%;height:100%"') }} />
      </div>
      <p style={{ ...muted, margin: "8px 0 0", fontSize: 12, maxWidth: 220 }}>{caption}</p>
    </div>
  );
}

function mahalPages(p: KankotriPagesProps, cover: ReactNode): ReactNode[] {
  const t = siteStrings(p.locale);
  const pc = PRINT_COPY[p.locale];
  const d = p.data;
  const on = (k: string) => p.config.sections.some((s) => s.key === k && s.enabled);
  const L = p.locale;
  const out: ReactNode[] = [cover];

  if (on("timeline"))
    d.events.forEach((e) => {
      const a = eventDateParts(e.startsAt, L);
      const end = eventDateParts(e.endsAt, L);
      const note = tr(e.description, L);
      out.push(
        <SPage size={p.size} key={`e${e.id}`}>
          <Arch title={tr(e.name, L)}>
            <Diamond style={{ marginTop: -4, marginBottom: 12 }} />
            {a && <p style={{ margin: 0, fontFamily: F.display, fontSize: 16.8 }}>{a.weekday}, {a.date}</p>}
            {a && <p style={{ margin: 0, fontSize: 16.8 }}>{a.time}{end ? ` – ${end.time}` : ""}</p>}
            {e.venue && <p style={{ margin: "8px 0 0", fontFamily: F.display, fontSize: 17.6 }}>{e.venue}</p>}
            {e.address && <p style={{ ...muted, margin: 0, fontSize: 14.7 }}>{e.address}</p>}
            {e.dressCode && <p style={{ ...muted, margin: "4px 0 0", fontSize: 13.76 }}>{t.dressCode}: {e.dressCode}</p>}
          </Arch>
          {note && (
            <div style={{ position: "absolute", right: 16, bottom: 72, width: "46%", maxWidth: 192, transform: "rotate(-2deg)", border: "3px double var(--w-accent)", background: "var(--w-surface)", padding: 12, boxShadow: "0 4px 10px rgba(0,0,0,.18)" }}>
              <p style={{ margin: 0, fontFamily: F.script, fontSize: 21.6, lineHeight: 1.25 }}>{note}</p>
            </div>
          )}
        </SPage>,
      );
    });

  const photos = d.gallery.map((g) => safeUrl(g.url)).filter((u): u is string => !!u).slice(0, 6);
  if (on("gallery") && photos.length)
    out.push(
      <SPage size={p.size} key="gallery">
        <Arch title={t.gallery}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {photos.map((u, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
              <img key={i} src={u} alt="" style={{ display: "block", width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 6 }} />
            ))}
          </div>
        </Arch>
      </SPage>,
    );

  if (on("family") && d.families.length)
    for (let i = 0; i < d.families.length; i += 4)
      out.push(
        <SPage size={p.size} key={`f${i}`}>
          <Arch title={t.family}>
            {d.families.slice(i, i + 4).map((f, j) => (
              <div key={j} style={{ marginTop: j ? 16 : 0 }}>
                <p style={{ margin: 0, fontFamily: F.display, fontSize: 19.2 }}>{tr(f.title, L)}</p>
                <p style={{ ...muted, margin: "4px 0 0", fontSize: 15.2, lineHeight: 1.6 }}>{f.members.join(" · ")}</p>
              </div>
            ))}
          </Arch>
        </SPage>,
      );

  if (on("rsvp") && d.rsvp.enabled)
    out.push(
      <SPage size={p.size} key="rsvp">
        <Arch title={t.rsvp}>
          {d.rsvp.deadline && <p style={{ ...muted, margin: "-4px 0 8px", fontSize: 14 }}>{t.rsvpBy} {longDate(d.rsvp.deadline, L)}</p>}
          {p.qrSvg && <QrTile svg={p.qrSvg} size={150} caption={pc.scanRsvp} />}
          {p.mapQrSvg && <QrTile svg={p.mapQrSvg} size={110} caption={pc.scanMap} />}
        </Arch>
      </SPage>,
    );

  if (on("contact") && d.contacts.length)
    for (let i = 0; i < d.contacts.length; i += 5)
      out.push(
        <SPage size={p.size} key={`c${i}`}>
          <Arch title={t.awaiting} script>
            {i === 0 && d.families[0] && <p style={{ margin: 0, fontFamily: F.display, fontSize: 19.2 }}>{tr(d.families[0].title, L)}</p>}
            <ul style={{ listStyle: "none", margin: "12px 0 0", padding: 0, display: "grid", gap: 8 }}>
              {d.contacts.slice(i, i + 5).map((c) => (
                <li key={c.phone} style={{ border: "1px solid var(--w-line)", background: "var(--w-surface)", padding: "8px 12px" }}>
                  <p style={{ margin: 0, fontFamily: F.display }}>{c.name}{c.role && tr(c.role, L) ? <span style={{ ...muted, fontSize: 14 }}> · {tr(c.role, L)}</span> : null}</p>
                  <p style={{ margin: "4px 0 0", fontSize: 15, color: ACCENT_TEXT }}>{c.phone}</p>
                </li>
              ))}
            </ul>
          </Arch>
        </SPage>,
      );

  const groom = tr(d.groom.name, L);
  const bride = tr(d.bride.name, L);
  out.push(
    <SPage size={p.size} key="thanks">
      <div style={{ position: "absolute", left: "50%", top: 103, width: 352, transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", padding: "28px 20px", background: "color-mix(in oklab, var(--w-surface) 88%, transparent)", boxShadow: "0 18px 40px -24px rgba(60,20,20,0.45)" }}>
        <Monogram a={groom} b={bride} className="size-16 text-xl" />
        <p lang="sa" style={{ margin: "16px 0 0", fontSize: 14, color: ACCENT_TEXT }}>॥ शुभं भवतु ॥</p>
        <h2 style={{ margin: "8px 0 0", fontWeight: 400, fontFamily: F.display, fontSize: "calc(38.4px * var(--w-scale))", lineHeight: 1 }}>{t.thankYou}</h2>
        <p style={{ margin: "8px 0 0", fontSize: 18, fontStyle: "italic" }}>{t.thankYouLine}</p>
        <p style={{ ...muted, margin: "12px 0 0", fontSize: 14 }}>{t.withLove} {groom} {t.and} {bride}</p>
        {d.hashtag && <p style={{ margin: "12px 0 0", fontFamily: F.display, fontSize: 20, color: ACCENT_TEXT }}>{d.hashtag}</p>}
      </div>
    </SPage>,
  );
  void kVirtualH;
  return out;
}

export const mahalKankotri: KankotriStyle = {
  match: (c) => c.base === "mahal",
  Pages: (p) => mahalPages(p, <Cover {...p} format="two" />),
  Cover,
  Frame,
  Invocation,
  Marker,
  Qr,
};
