import type { CSSProperties, ReactNode } from "react";
import { longDate, tr } from "../../engine/style";
import { siteStrings } from "../../engine/strings";
import type { KankotriPagesProps } from "../extension";
import { dayParts, eventArt, vrindavanStrings } from "./strings";

/** `/templates/vrindavan/` base path for all painted Pichwai card images. */
const ART = "/templates/vrindavan";
/** `n` reference-px scaled to the real page (1 ref-px = 1px on a 559px-wide A5). */
const u = (n: number) => `calc(${n} * var(--k-u))`;

const INK = "var(--w-accent, #7a1f1f)";
const GOLD = "#a67c24";
const PAPER = "#f2e0c1";

type Pp = KankotriPagesProps;

/* eslint-disable @next/next/no-img-element -- printed by Chromium */

/**
 * A painted Pichwai card filling the page (same design as the website's Card component).
 * The card image is 720×1279 px original; on a 559 px wide virtual page the card sits
 * centred with a small margin, same as the website's max-w-md container.
 */
function PageCard({
  src,
  children,
}: {
  src: string;
  children?: ReactNode;
}) {
  const cardW = 448; // ref-px — matches website max-w-md ~= 448px at 559px viewport
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        background: PAPER,
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        paddingTop: u(24),
      }}
    >
      <div
        style={{
          position: "relative",
          width: u(cardW),
          border: `${u(1)} solid var(--w-line)`,
          borderRadius: u(16),
          overflow: "hidden",
          background: "var(--w-surface)",
          boxShadow: `0 ${u(20)} ${u(60)} ${u(-20)} rgb(122 31 31 / 0.25)`,
          flexShrink: 0,
        }}
      >
        <img
          src={`${ART}/${src}`}
          width={720}
          height={1279}
          alt=""
          style={{ display: "block", width: "100%", height: "auto" }}
        />
        {children}
      </div>
    </div>
  );
}

/** Text area on a card as fractions of the card width/height — identical to the website's Slot. */
function Slot({
  box,
  align = "center",
  children,
  style,
}: {
  box: [number, number, number, number];
  align?: "left" | "center";
  children: ReactNode;
  style?: CSSProperties;
}) {
  const [x0, y0, x1, y1] = box;
  return (
    <div
      style={{
        position: "absolute",
        left: `${x0 * 100}%`,
        top: `${y0 * 100}%`,
        width: `${(x1 - x0) * 100}%`,
        height: `${(y1 - y0) * 100}%`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: align === "left" ? "flex-start" : "center",
        textAlign: align === "left" ? "left" : "center",
        overflow: "hidden",
        color: INK,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function body(extra?: CSSProperties): CSSProperties {
  return { margin: 0, fontSize: u(16.056), lineHeight: 1.45, ...extra };
}

/** Divider: rule · ❀ · rule (same as the website's Divider component). */
function Divider() {
  return (
    <div
      aria-hidden
      style={{
        display: "flex",
        alignItems: "center",
        gap: u(10),
        margin: `${u(14)} auto`,
        width: "60%",
        color: GOLD,
        fontSize: u(14),
      }}
    >
      <span style={{ flex: 1, height: u(1), background: `linear-gradient(to right, transparent, ${GOLD})` }} />
      <span>❀</span>
      <span style={{ flex: 1, height: u(1), background: `linear-gradient(to left, transparent, ${GOLD})` }} />
    </div>
  );
}

/** Venue kicker: styled heading used in the venue and footer pages. */
function Kicker({ children }: { children: ReactNode }) {
  return (
    <p
      style={{
        margin: 0,
        fontFamily: "var(--w-font-display)",
        fontSize: u(11),
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        color: GOLD,
      }}
    >
      {children}
    </p>
  );
}


// ─── Page builders ───────────────────────────────────────────────────────────

function InvitationPage(p: Pp) {
  const s = vrindavanStrings[p.locale];
  const bp = tr(p.data.bride.parents, p.locale);
  const gp = tr(p.data.groom.parents, p.locale);
  const blessedBy = p.data.blessedBy ? tr(p.data.blessedBy, p.locale) : "";
  const grandparents = p.data.grandparents ? tr(p.data.grandparents, p.locale) : "";
  const text = tr(p.data.invitation, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  const groom = tr(p.data.groom.name, p.locale);

  return (
    <PageCard src="card-invite.webp">
      {/* Website's Slot box: [0.17, 0.27, 0.83, 0.9] */}
      <Slot box={[0.17, 0.27, 0.83, 0.9]} style={{ justifyContent: "flex-start" }}>
        {blessedBy && <p style={body({ whiteSpace: "pre-line" })}>{blessedBy}</p>}
        {grandparents && <p style={body({ marginTop: u(14), whiteSpace: "pre-line" })}>{grandparents}</p>}
        {text && (
          <p
            style={body({
              fontStyle: "italic",
              marginTop: blessedBy || grandparents ? u(14) : 0,
              whiteSpace: "pre-line",
            })}
          >
            {text}
          </p>
        )}
        <p style={{ margin: `${u(28)} 0 0`, fontFamily: "var(--w-font-script)", fontSize: u(34), lineHeight: 1.1, color: INK }}>
          {p.brideFirst ? groom : bride}
        </p>
        {(p.brideFirst ? gp : bp) && (
          <p style={body()}>
            {p.brideFirst ? s.sonOf : s.daughterOf} {p.brideFirst ? gp : bp}
          </p>
        )}
        <p style={body({ fontStyle: "italic", margin: `${u(11)} 0` })}>{s.with}</p>
        <p style={{ margin: 0, fontFamily: "var(--w-font-script)", fontSize: u(34), lineHeight: 1.1, color: INK }}>
          {p.brideFirst ? bride : groom}
        </p>
        {(p.brideFirst ? bp : gp) && (
          <p style={body()}>
            {p.brideFirst ? s.daughterOf : s.sonOf} {p.brideFirst ? bp : gp}
          </p>
        )}
        {p.data.hashtag && <p style={body({ marginTop: u(28) })}>{p.data.hashtag}</p>}
      </Slot>
    </PageCard>
  );
}

function WelcomePage(p: Pp) {
  const parents = tr(p.data.bride.parents, p.locale);
  return (
    <PageCard src="card-poem.webp">
      {/* Website's Slot box: [0.15, 0.683, 0.85, 0.727] */}
      {parents && (
        <Slot box={[0.15, 0.683, 0.85, 0.727]}>
          <p style={body()}>— {parents} —</p>
        </Slot>
      )}
    </PageCard>
  );
}

function CountdownPage(p: Pp) {
  const t = siteStrings(p.locale);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: PAPER,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "var(--w-font-body)",
        color: INK,
        textAlign: "center",
        gap: u(8),
      }}
    >
      <Kicker>{t.saveTheDate}</Kicker>
      <Divider />
      <p
        style={{
          margin: 0,
          fontFamily: "var(--w-font-script)",
          fontSize: u(42),
          lineHeight: 1.1,
          color: INK,
        }}
      >
        {p.date}
      </p>
      <p style={{ margin: 0, fontSize: u(16), color: GOLD }}>{p.city}</p>
    </div>
  );
}

function EventPage(p: Pp & { eventIndex: number }) {
  const e = p.data.events[p.eventIndex];
  if (!e) return null;
  const s = vrindavanStrings[p.locale];
  const art = eventArt(e.kind);
  const srcMap: Record<string, string> = {
    arrival: "card-arrival.webp",
    raas: "card-raas.webp",
    haldi: "card-haldi.webp",
    fera: "card-fera.webp",
  };
  const boxMap: Record<string, { box: [number, number, number, number]; align: "left" | "center" }> = {
    arrival: { box: [0.09, 0.245, 0.74, 0.62], align: "left" },
    raas:    { box: [0.21, 0.315, 0.81, 0.69], align: "center" },
    haldi:   { box: [0.25, 0.362, 0.75, 0.64], align: "center" },
    fera:    { box: [0.05, 0.275, 0.57, 0.555], align: "left" },
  };
  const { box, align } = boxMap[art];
  const d = e.startsAt ? dayParts(e.startsAt, p.locale) : null;
  const tagline = tr(e.tagline, p.locale);
  const description = tr(e.description, p.locale);
  const program = e.program ?? [];

  return (
    <PageCard src={srcMap[art]}>
      <Slot box={box} align={align} style={{ justifyContent: "flex-start" }}>
        {d && (
          <>
            <p style={body({ fontWeight: 500 })}>{d.weekday}</p>
            <p style={{ margin: 0, fontFamily: "var(--w-font-display)", fontSize: u(48), lineHeight: 1, color: INK }}>
              {d.day}
              {d.suffix && <sup style={{ fontSize: "0.4em" }}>{d.suffix}</sup>}
            </p>
            <p style={body()}>{d.monthYear}</p>
          </>
        )}
        {tagline && <p style={body({ fontStyle: "italic", marginTop: u(17) })}>{tagline}</p>}
        {program.length > 0 ? (
          <ul style={{ ...body({ marginTop: u(17) }), listStyle: "none", padding: 0, width: "100%" }}>
            {program.map((item, i) => (
              <li key={i} style={{ display: "flex", justifyContent: align === "left" ? "space-between" : "center", gap: u(8) }}>
                <span>{tr(item.title, p.locale)}</span>
                <span>— {item.time}</span>
              </li>
            ))}
          </ul>
        ) : (
          d && <p style={body({ marginTop: u(17) })}>{d.time}</p>
        )}
        {description && <p style={body({ fontSize: u(13), marginTop: u(11) })}>{description}</p>}
        {e.venue && (
          <p style={body({ marginTop: u(17) })}>
            {s.at}
            <br />
            {[e.venue, e.address].filter(Boolean).join(", ")}
          </p>
        )}
      </Slot>
    </PageCard>
  );
}

function FamilyPage(p: Pp) {
  const s = vrindavanStrings[p.locale];
  const groups = p.data.families.map((g) => ({ title: tr(g.title, p.locale), members: g.members }));
  return (
    <PageCard src="card-family.webp">
      {/* Website's Slot box: [0.22, 0.155, 0.78, 0.66] */}
      <Slot box={[0.22, 0.155, 0.78, 0.66]} style={{ justifyContent: "flex-start" }}>
        <p
          style={{
            margin: 0,
            fontFamily: "var(--w-font-display)",
            fontSize: u(14),
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: GOLD,
          }}
        >
          {s.sharingJoy}
        </p>
        {groups.map((g, i) => (
          <div key={`${g.title}-${i}`} style={{ marginTop: u(22) }}>
            <p
              style={{
                margin: 0,
                fontFamily: "var(--w-font-display)",
                fontSize: u(13),
                letterSpacing: "0.08em",
                color: INK,
              }}
            >
              {g.title}
            </p>
            <ul style={{ listStyle: "none", padding: 0, margin: `${u(5)} 0 0` }}>
              {g.members.map((m) => (
                <li key={m} style={body({ fontSize: u(14) })}>{m}</li>
              ))}
            </ul>
          </div>
        ))}
      </Slot>
    </PageCard>
  );
}

function VenuePage(p: Pp) {
  const s = vrindavanStrings[p.locale];
  const t = siteStrings(p.locale);
  const event = p.data.events.find((e) => e.venue || e.address || e.mapsUrl);
  const name = p.data.venue?.name ?? event?.venue;
  const address = p.data.venue?.address ?? event?.address;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: PAPER,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "var(--w-font-body)",
        color: INK,
        textAlign: "center",
        padding: u(40),
        boxSizing: "border-box",
      }}
    >
      <Kicker>{s.venueKicker}</Kicker>
      <p
        style={{
          margin: `${u(8)} 0 0`,
          fontFamily: "var(--w-font-script)",
          fontSize: u(42),
          lineHeight: 1.1,
          color: INK,
        }}
      >
        {s.whereWeCelebrate}
      </p>
      <Divider />
      {name && (
        <p style={{ margin: 0, fontSize: u(20), fontWeight: 600, color: INK }}>{name}</p>
      )}
      {address && <p style={body({ color: "#6a4a3a", marginTop: u(8) })}>{address}</p>}
      {p.mapQrSvg && (
        <div style={{ marginTop: u(28), display: "flex", flexDirection: "column", alignItems: "center", gap: u(8) }}>
          <div
            style={{ width: u(120), background: "#fff", padding: "5%", border: `0.3mm solid ${GOLD}`, borderRadius: u(4) }}
            dangerouslySetInnerHTML={{ __html: p.mapQrSvg }}
          />
          <p style={{ margin: 0, fontSize: u(13), color: "#6a4a3a" }}>{t.directions}</p>
        </div>
      )}
    </div>
  );
}

function RsvpPage(p: Pp) {
  const contacts = p.data.contacts.slice(0, 3);
  const rsvp = p.data.rsvp;
  const replyBy = rsvp?.deadline ? longDate(rsvp.deadline, p.locale) : null;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: PAPER,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "var(--w-font-body)",
        color: INK,
        textAlign: "center",
        padding: u(40),
        boxSizing: "border-box",
        gap: u(16),
      }}
    >
      <Kicker>RSVP</Kicker>
      <Divider />
      {replyBy && (
        <p style={body()}>
          {tr({ en: "Reply by", gu: "જવાબ આપો", hi: "जवाब दें" }, p.locale)}: <strong>{replyBy}</strong>
        </p>
      )}
      {contacts.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: u(6) }}>
          {contacts.map((c) => (
            <p key={c.name} style={body()}>
              {c.name} · {c.phone}
            </p>
          ))}
        </div>
      )}
      {p.qrSvg && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: u(8), marginTop: u(8) }}>
          <div
            style={{ width: u(130), background: "#fff", padding: "5%", border: `0.3mm solid ${GOLD}`, borderRadius: u(4) }}
            dangerouslySetInnerHTML={{ __html: p.qrSvg }}
          />
          <p style={{ margin: 0, fontSize: u(12), color: "#6a4a3a" }}>
            {tr({ en: "Scan to RSVP", gu: "RSVP માટે સ્કેન કરો", hi: "RSVP के लिए स्कैन करें" }, p.locale)}
          </p>
        </div>
      )}
    </div>
  );
}

function FooterPage(p: Pp) {
  const s = vrindavanStrings[p.locale];
  const t = siteStrings(p.locale);
  const groom = tr(p.data.groom.name, p.locale);
  const bride = tr(p.data.bride.name, p.locale);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: PAPER,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "var(--w-font-body)",
        color: INK,
        textAlign: "center",
        gap: u(10),
        padding: u(40),
        boxSizing: "border-box",
      }}
    >
      <Kicker>{s.withLove}</Kicker>
      <p
        style={{
          margin: 0,
          fontFamily: "var(--w-font-script)",
          fontSize: u(48),
          lineHeight: 1.1,
          color: INK,
        }}
      >
        {groom} {t.and} {bride}
      </p>
      {/* Footer rule: rule · 🏵️ · rule */}
      <div
        aria-hidden
        style={{
          display: "flex",
          alignItems: "center",
          gap: u(12),
          width: "50%",
          color: GOLD,
          fontSize: u(16),
          margin: `${u(4)} 0`,
        }}
      >
        <span style={{ flex: 1, height: u(1), background: `linear-gradient(to right, transparent, ${GOLD})` }} />
        <span>🏵️</span>
        <span style={{ flex: 1, height: u(1), background: `linear-gradient(to left, transparent, ${GOLD})` }} />
      </div>
      {p.date && <p style={{ margin: 0, fontSize: u(16), color: GOLD }}>{p.date}</p>}
      {p.data.hashtag && (
        <p
          style={{
            margin: 0,
            fontFamily: "var(--w-font-display)",
            fontSize: u(13),
            letterSpacing: "0.1em",
            color: GOLD,
          }}
        >
          {p.data.hashtag}
        </p>
      )}
    </div>
  );
}

// ─── Exported page list ───────────────────────────────────────────────────────

function on(key: string, p: Pp) {
  const sec = p.config.sections.find((s) => s.key === key);
  return sec ? sec.enabled !== false : false;
}

export function vrindavanPages(p: Pp, cover: ReactNode): ReactNode[] {
  const pages: ReactNode[] = [cover];

  if (on("invitation", p)) pages.push(<InvitationPage {...p} />);
  if (on("welcome", p)) pages.push(<WelcomePage {...p} />);
  if (on("countdown", p) && p.data.date) pages.push(<CountdownPage {...p} />);

  if (on("timeline", p)) {
    p.data.events.forEach((_, i) => {
      pages.push(<EventPage {...p} eventIndex={i} key={`ev${i}`} />);
    });
  }

  if (on("family", p) && p.data.families.length > 0) pages.push(<FamilyPage {...p} />);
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
