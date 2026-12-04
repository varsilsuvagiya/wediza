import type { CSSProperties, ReactNode } from "react";
import { eventDateParts, longDate, tr } from "../../engine/style";
import { siteStrings } from "../../engine/strings";
import type { KankotriPagesProps } from "../extension";
import { ART } from "./art";
import { dakshinStrings, eventArt, joinLine, initial } from "./strings";

/** `n` reference-px scaled to the real page (1 ref-px = 1px on a 559px-wide A5). */
const u = (n: number) => `calc(${n} * var(--k-u))`;
const vw = (n: number) => `calc(${n} * var(--k-vw))`;

const DEEP = "color-mix(in oklab, var(--w-accent2) 78%, black)";
const SOFT = "color-mix(in oklab, var(--w-text) 80%, transparent)";
const RULE = "color-mix(in oklab, var(--w-line) 60%, transparent)";
const SHADOW = `0 ${u(20)} ${u(60)} ${u(-20)} rgb(122 21 38 / 0.25)`;
const PAPER = "#f9f8f2";

type Pp = KankotriPagesProps;

/* eslint-disable @next/next/no-img-element -- printed by Chromium */

/** Cream gate paper with watercolour roses at head and foot — same as the Frame for inner pages. */
function GatePaper({ children }: { children: ReactNode }) {
  // gate-bg.webp is 1024×1024; the bands are cut from the same rows the website uses.
  const s = 559 / (985 - 40);
  const band = (y0: number, y1: number, bottom?: boolean): CSSProperties => ({
    position: "absolute",
    left: 0,
    right: 0,
    [bottom ? "bottom" : "top"]: 0,
    height: u((y1 - y0) * s),
    overflow: "hidden",
    WebkitMaskImage: bottom
      ? "linear-gradient(to top,#000 78%,transparent)"
      : "linear-gradient(#000 78%,transparent)",
    maskImage: bottom
      ? "linear-gradient(to top,#000 78%,transparent)"
      : "linear-gradient(#000 78%,transparent)",
  });
  return (
    <div style={{ position: "absolute", inset: 0, background: PAPER }}>
      {/* Top rose band */}
      <div aria-hidden style={band(30, 430)}>
        <img
          src={`${ART}/gate-bg.webp`}
          alt=""
          style={{ position: "absolute", maxWidth: "none", width: u(1024 * s), left: u(-40 * s), top: u(-30 * s) }}
        />
      </div>
      {/* Bottom rose band */}
      <div aria-hidden style={band(600, 995, true)}>
        <img
          src={`${ART}/gate-bg.webp`}
          alt=""
          style={{ position: "absolute", maxWidth: "none", width: u(1024 * s), left: u(-40 * s), top: u(-600 * s) }}
        />
      </div>
      {/* The inner card frame */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: "5.2% 6.4%",
          border: `${u(2)} solid var(--w-line)`,
          borderRadius: u(16),
          background: "color-mix(in oklab, var(--w-bg) 94%, transparent)",
          boxShadow: SHADOW,
        }}
      />
      {children}
    </div>
  );
}

/** Couple monogram disc — same as the website's Monogram component. */
function Monogram({ groom, bride }: { groom: string; bride: string }) {
  return (
    <span
      aria-hidden
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: u(48),
        height: u(48),
        borderRadius: "50%",
        background: "color-mix(in oklab, var(--w-accent2) 15%, var(--w-surface))",
        border: `${u(1.5)} solid color-mix(in oklab, var(--w-accent2) 40%, transparent)`,
        fontFamily: "var(--w-font-script)",
        fontSize: u(18),
        color: DEEP,
        gap: u(2),
      }}
    >
      <span>{initial(groom)}</span>
      <span>{initial(bride)}</span>
    </span>
  );
}

/** Thin rule with ❀ in the middle — same as Flourish. */
function Flourish() {
  return (
    <div
      aria-hidden
      style={{
        display: "flex",
        alignItems: "center",
        gap: u(10),
        margin: `${u(12)} auto`,
        width: "55%",
        color: "var(--w-accent2)",
        fontSize: u(14),
      }}
    >
      <span style={{ flex: 1, height: u(0.8), background: "var(--w-line)" }} />
      <span>❀</span>
      <span style={{ flex: 1, height: u(0.8), background: "var(--w-line)" }} />
    </div>
  );
}

/** Cinzel-style kicker text. */
function Kicker({ children }: { children: ReactNode }) {
  return (
    <p
      style={{
        margin: 0,
        fontFamily: "var(--w-font-display)",
        fontSize: u(11),
        fontWeight: 700,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: DEEP,
      }}
    >
      {children}
    </p>
  );
}

// ─── Page builders ────────────────────────────────────────────────────────────

/** Hero — already the existing Cover, passed in as the first page. */

/**
 * Countdown / save-the-date page. Scratch card becomes the static date.
 * Shows Ganesh pill + date in the same cream gate paper.
 */
function CountdownPage(p: Pp) {
  const s = dakshinStrings[p.locale];
  const t = siteStrings(p.locale);
  return (
    <GatePaper>
      <div
        style={{
          position: "absolute",
          inset: "8% 10%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: "var(--w-font-body)",
          gap: u(16),
        }}
      >
        <img src={`${ART}/ganesh.webp`} width={256} height={373} alt="" style={{ height: u(72), width: "auto" }} />
        <p
          style={{
            display: "inline-block",
            margin: 0,
            padding: `${u(5)} ${u(20)}`,
            border: `${u(1)} solid ${RULE}`,
            borderRadius: 999,
            background: "color-mix(in oklab, var(--w-bg) 90%, transparent)",
            color: DEEP,
            fontFamily: "var(--w-font-display)",
            fontSize: u(11),
            fontWeight: 700,
            letterSpacing: "0.22em",
          }}
        >
          {s.invocation}
        </p>
        <Flourish />
        <Kicker>{t.saveTheDate}</Kicker>
        <p
          style={{
            margin: 0,
            fontFamily: "var(--w-font-display)",
            fontSize: u(22),
            fontWeight: 700,
            color: DEEP,
            lineHeight: 1.3,
          }}
        >
          {p.date}
        </p>
        <p style={{ margin: 0, fontSize: u(15), color: SOFT }}>{p.city}</p>
      </div>
    </GatePaper>
  );
}

/**
 * One event page. Uses the event background image (`event-{art}.webp`) and
 * couple illustration (`couple-{art}.webp`) with a glass card overlay — same
 * layout as the website's DakshinTimeline list items.
 */
function EventPage(p: Pp & { eventIndex: number }) {
  const e = p.data.events[p.eventIndex];
  if (!e) return null;
  const s = dakshinStrings[p.locale];
  const art = eventArt(e.kind, p.eventIndex);
  const date = eventDateParts(e.startsAt, p.locale);
  const tagline = tr(e.tagline, p.locale);
  const description = tr(e.description, p.locale);
  const program = e.program ?? [];
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);

  // The website's glass card: inset from edges with a blurred backdrop and a soft border.
  const glass: CSSProperties = {
    position: "absolute",
    left: "7%",
    right: "7%",
    top: "10%",
    bottom: "10%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    padding: `${u(20)} ${u(24)}`,
    boxSizing: "border-box",
    background: "color-mix(in oklab, var(--w-surface) 88%, transparent)",
    backdropFilter: "blur(6px)",
    WebkitBackdropFilter: "blur(6px)",
    border: `${u(1)} solid color-mix(in oklab, var(--w-line) 70%, transparent)`,
    borderRadius: u(20),
    boxShadow: `0 ${u(8)} ${u(32)} rgb(0 0 0 / 0.12)`,
    fontFamily: "var(--w-font-body)",
    color: "var(--w-text)",
    gap: u(6),
  };

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {/* Event background art */}
      <img
        src={`${ART}/event-${art}.webp`}
        alt=""
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
      />
      {/* Couple illustration bottom-right */}
      <img
        src={`${ART}/couple-${art}.webp`}
        alt=""
        style={{ position: "absolute", right: 0, bottom: 0, height: "55%", width: "auto", objectFit: "contain" }}
      />
      {/* Glass card */}
      <div style={glass}>
        <Monogram groom={groom} bride={bride} />
        <p
          style={{
            margin: `${u(8)} 0 0`,
            fontFamily: "var(--w-font-display)",
            fontSize: u(11),
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: SOFT,
            textTransform: "uppercase",
          }}
        >
          {joinLine(e, s)}
        </p>
        {tagline && (
          <p style={{ margin: `${u(4)} 0 0`, fontStyle: "italic", fontSize: u(14), color: SOFT }}>{tagline}</p>
        )}
        {/* Glass rule */}
        <div aria-hidden style={{ width: "60%", height: u(1), background: "var(--w-line)", margin: `${u(10)} 0` }} />
        <p
          style={{
            margin: 0,
            fontFamily: "var(--w-font-display)",
            fontSize: u(22),
            fontWeight: 700,
            color: DEEP,
          }}
        >
          {tr(e.name, p.locale)}
        </p>
        {date && (
          <p
            style={{
              display: "inline-block",
              margin: `${u(10)} 0 0`,
              padding: `${u(4)} ${u(14)}`,
              border: `${u(1)} solid var(--w-line)`,
              borderRadius: 999,
              background: "color-mix(in oklab, var(--w-bg) 80%, transparent)",
              fontFamily: "var(--w-font-display)",
              fontSize: u(13),
              fontWeight: 700,
              color: DEEP,
            }}
          >
            {date.date} | {date.time}
          </p>
        )}
        {program.length > 0 && (
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: `${u(10)} 0 0`,
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: u(4),
              fontSize: u(13),
            }}
          >
            {program.map((item, j) => (
              <li key={j} style={{ display: "flex", justifyContent: "space-between" }}>
                <span>✦ {tr(item.title, p.locale)}</span>
                <span style={{ fontWeight: 600 }}>{item.time}</span>
              </li>
            ))}
          </ul>
        )}
        {e.venue && (
          <p style={{ margin: `${u(10)} 0 0`, fontSize: u(13), color: SOFT, display: "flex", alignItems: "center", gap: u(4) }}>
            📍 {e.venue}
          </p>
        )}
        {description && (
          <p style={{ margin: `${u(6)} 0 0`, fontSize: u(12), color: SOFT, whiteSpace: "pre-line" }}>{description}</p>
        )}
      </div>
    </div>
  );
}

/** Family page — "Awaiting Your Noble Presence" with family groups in script. */
function FamilyPage(p: Pp) {
  const s = dakshinStrings[p.locale];
  const closing = tr(p.data.closing, p.locale);
  const groups = p.data.families.map((g) => ({ title: tr(g.title, p.locale), members: g.members }));

  return (
    <GatePaper>
      <div
        style={{
          position: "absolute",
          inset: "8% 10%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: "var(--w-font-body)",
          gap: u(8),
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: "var(--w-font-script)",
            fontSize: vw(10),
            color: "var(--w-accent)",
            lineHeight: 1.1,
          }}
        >
          {s.awaiting}
        </p>
        <Flourish />
        {closing && (
          <p style={{ margin: 0, fontSize: u(15), color: SOFT, lineHeight: 1.6, whiteSpace: "pre-line" }}>{closing}</p>
        )}
        {groups.map((g, i) => (
          <div key={`${g.title}-${i}`} style={{ marginTop: u(12), width: "100%" }}>
            <div style={{ height: u(1), background: "var(--w-line)", margin: `0 auto ${u(10)}`, width: "40%", opacity: 0.5 }} />
            <Kicker>{g.title}</Kicker>
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: `${u(4)} 0 0`,
                fontFamily: "var(--w-font-script)",
                fontSize: u(20),
                color: "var(--w-accent)",
                lineHeight: 1.3,
              }}
            >
              {g.members.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </GatePaper>
  );
}

/** Venue page — location kicker + script name + address + map QR. */
function VenuePage(p: Pp) {
  const s = dakshinStrings[p.locale];
  const t = siteStrings(p.locale);
  const event = p.data.events.find((e) => e.venue || e.address || e.mapsUrl);
  const name = p.data.venue?.name ?? event?.venue;
  const address = p.data.venue?.address ?? event?.address;

  return (
    <GatePaper>
      <div
        style={{
          position: "absolute",
          inset: "8% 10%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: "var(--w-font-body)",
          gap: u(10),
        }}
      >
        <Kicker>{s.whereWeCelebrate}</Kicker>
        {name && (
          <p
            style={{
              margin: `${u(6)} 0 0`,
              fontFamily: "var(--w-font-script)",
              fontSize: vw(10),
              color: "var(--w-accent)",
              lineHeight: 1.1,
            }}
          >
            {name}
          </p>
        )}
        <Flourish />
        <p style={{ margin: 0, fontSize: u(15), color: SOFT, lineHeight: 1.6 }}>
          {s.joinVenue}
          <br />
          {[name, address].filter(Boolean).join(", ")}
        </p>
        <p style={{ margin: 0, fontSize: u(13), fontStyle: "italic", color: SOFT }}>{s.foreverBegins}</p>
        {p.mapQrSvg && (
          <div style={{ marginTop: u(16), display: "flex", flexDirection: "column", alignItems: "center", gap: u(8) }}>
            <div
              style={{ width: u(110), background: "#fff", padding: "5%", border: "0.3mm solid var(--w-line)", borderRadius: u(4) }}
              dangerouslySetInnerHTML={{ __html: p.mapQrSvg }}
            />
            <p style={{ margin: 0, fontSize: u(12), color: SOFT }}>{t.directions}</p>
          </div>
        )}
      </div>
    </GatePaper>
  );
}

/** RSVP page — reply-by, contacts, QR. */
function RsvpPage(p: Pp) {
  const rsvp = p.data.rsvp;
  const contacts = p.data.contacts.slice(0, 3);
  const replyBy = rsvp?.deadline ? longDate(rsvp.deadline, p.locale) : null;

  return (
    <GatePaper>
      <div
        style={{
          position: "absolute",
          inset: "8% 10%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: "var(--w-font-body)",
          gap: u(14),
        }}
      >
        <Kicker>RSVP</Kicker>
        <Flourish />
        {replyBy && (
          <p style={{ margin: 0, fontSize: u(15), color: SOFT }}>
            {tr({ en: "Reply by", gu: "જવાબ આપો", hi: "जवाब दें" }, p.locale)}: <strong style={{ color: DEEP }}>{replyBy}</strong>
          </p>
        )}
        {contacts.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: u(6) }}>
            {contacts.map((c) => (
              <p key={c.name} style={{ margin: 0, fontSize: u(14), color: SOFT }}>
                {c.name} · {c.phone}
              </p>
            ))}
          </div>
        )}
        {p.qrSvg && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: u(8), marginTop: u(8) }}>
            <div
              style={{ width: u(120), background: "#fff", padding: "5%", border: "0.3mm solid var(--w-line)", borderRadius: u(4) }}
              dangerouslySetInnerHTML={{ __html: p.qrSvg }}
            />
            <p style={{ margin: 0, fontSize: u(12), color: SOFT }}>
              {tr({ en: "Scan to RSVP", gu: "RSVP માટે સ્કેન કરો", hi: "RSVP के लिए स्कैन करें" }, p.locale)}
            </p>
          </div>
        )}
      </div>
    </GatePaper>
  );
}

/** Footer page — with love, names, heart rule, date range, hashtag. */
function FooterPage(p: Pp) {
  const s = dakshinStrings[p.locale];
  const t = siteStrings(p.locale);
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);

  return (
    <GatePaper>
      <div
        style={{
          position: "absolute",
          inset: "8% 10%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: "var(--w-font-body)",
          gap: u(8),
        }}
      >
        <Kicker>{s.withLove}</Kicker>
        <p
          style={{
            margin: `${u(6)} 0 0`,
            fontFamily: "var(--w-font-script)",
            fontSize: vw(14),
            color: "var(--w-accent)",
            lineHeight: 1.1,
          }}
        >
          {groom} {t.and} {bride}
        </p>
        {/* Heart rule */}
        <div
          aria-hidden
          style={{
            display: "flex",
            alignItems: "center",
            gap: u(10),
            margin: `${u(8)} 0`,
            width: "50%",
            color: RULE,
          }}
        >
          <span style={{ flex: 1, height: u(1), background: RULE }} />
          <svg viewBox="0 0 24 24" style={{ width: u(20), height: u(20), flexShrink: 0 }} focusable="false">
            <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.6 4.5c2 0 3.4 1.1 4.2 2.4h2.4c.8-1.3 2.2-2.4 4.2-2.4 3.6 0 5.7 3.9 4.2 7.3C19.5 16.4 12 21 12 21Z" fill="#e11d48" />
          </svg>
          <span style={{ flex: 1, height: u(1), background: RULE }} />
        </div>
        {p.date && (
          <p style={{ margin: 0, fontSize: u(16), color: DEEP, fontFamily: "var(--w-font-display)", fontWeight: 700 }}>{p.date}</p>
        )}
        {p.data.hashtag && (
          <p style={{ margin: `${u(6)} 0 0`, fontFamily: "var(--w-font-display)", fontSize: u(12), letterSpacing: "0.1em", color: SOFT }}>
            {p.data.hashtag}
          </p>
        )}
      </div>
    </GatePaper>
  );
}

// ─── Exported page list ───────────────────────────────────────────────────────

function on(key: string, p: Pp) {
  const sec = p.config.sections.find((s) => s.key === key);
  return sec ? sec.enabled !== false : false;
}

export function dakshinPages(p: Pp, cover: ReactNode): ReactNode[] {
  const pages: ReactNode[] = [cover];

  if (on("countdown", p) && p.data.date) pages.push(<CountdownPage {...p} />);

  if (on("timeline", p)) {
    p.data.events.forEach((_, i) => {
      pages.push(<EventPage {...p} eventIndex={i} key={`ev${i}`} />);
    });
  }

  if (on("dresscode", p)) {
    // Dress code is listed in events; we include the event cards above with dress code
    // shown inside each glass card — no separate page needed.
  }

  if (on("family", p)) {
    const closing = tr(p.data.closing, p.locale);
    if (closing || p.data.families.length > 0) pages.push(<FamilyPage {...p} />);
  }

  if (on("venue", p)) {
    const ev = p.data.events.find((e) => e.venue || e.address || e.mapsUrl);
    if (p.data.venue?.name || ev?.venue) pages.push(<VenuePage {...p} />);
  }

  const rsvp = p.data.rsvp;
  if (on("rsvp", p) && (rsvp?.deadline || p.data.contacts.length > 0 || p.qrSvg)) {
    pages.push(<RsvpPage {...p} />);
  }

  if (on("footer", p)) pages.push(<FooterPage {...p} />);

  return pages;
}
