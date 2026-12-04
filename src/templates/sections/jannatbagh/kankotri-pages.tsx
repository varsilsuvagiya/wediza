import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { KankotriPagesProps } from "../extension";
import { longDate, safeUrl, tr } from "../../engine/style";
import { siteStrings } from "../../engine/strings";
import type { WeddingData } from "../../engine/types";
import { KFit, kVirtualH } from "../../kankotri/fit";
import { kankotriStrings } from "../../kankotri/strings";
import { cultureUi } from "../dsi/culture/ui";
import { dateText, eventWhen, eventsCount, onwardsTime, weddingMoment } from "../dsi/format";
import { JANNAT_ART } from "./art";
import { jannatCopy } from "./strings";

/**
 * Jannat Bagh "full invitation": one print page (or a few) for every section of the website, in the same artwork, fonts,
 * colours and words. Pages are built on `KFit` (a 559 px wide virtual page), reuse the website's class names so
 * `jannatbagh.css` styles them, and add `kankotri-pages` rules (scoped to `.kj`) that replace everything the website
 * leaves to the viewport (vw/svh sizes), scripted reveals, animation and the interactive parts.
 *
 * Interactive parts: the scratch card becomes the revealed date; the RSVP form becomes the reply-by date, the contacts and
 * the wedding-site QR; the map embed becomes the venue plaque with the map QR; music, countdown, petals, birds, glow
 * canvas, gate, dock and share buttons are not printed.
 */

const A = JANNAT_ART;
const P = '[data-template="jannatbagh"].kj';

type Pp = KankotriPagesProps;
type Ctx = { p: Pp; h: number; c: (typeof jannatCopy)["en"]; locale: Pp["locale"] };

const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);
const cityOf = (p: Pp) => tr(p.data.city, p.locale);
const cityShort = (p: Pp) => cityOf(p).split(",")[0].trim();

/** Words only the printed card needs (the website has no such lines). */
const PRINT_COPY = {
  en: { scanRsvp: "Scan to RSVP and see the full invitation online", queries: "For any queries" },
  gu: { scanRsvp: "RSVP કરવા અને પૂરું આમંત્રણ જોવા સ્કેન કરો", queries: "કોઈ પણ પૂછપરછ માટે" },
  hi: { scanRsvp: "RSVP करने और पूरा निमंत्रण देखने के लिए स्कैन करें", queries: "किसी भी जानकारी के लिए" },
} as const;

/** Text with its line breaks kept. */
function Lines({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((l, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {l}
        </Fragment>
      ))}
    </>
  );
}

/** Static artwork (no lazy loading: the PDF is rendered without scrolling). */
function Art({ src, className, style }: { src: string; className?: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element -- printed by Chromium
  return <img className={className} src={`${A}/${src}`} alt="" aria-hidden="true" style={style} />;
}

/** One print page: the website's root element (so its CSS applies) on the 559 px virtual page, optionally drawn smaller (`s`) to fit a tall composition. */
function Page({ size, ground, section, sectionStyle, s = 1, children, style }: { size: Pp["size"]; ground: string; section?: string; sectionStyle?: CSSProperties; s?: number; children: ReactNode; style?: CSSProperties }) {
  const h = kVirtualH(size);
  return (
    <KFit size={size}>
      <div
        data-template="jannatbagh"
        data-family="culture"
        className={`kj ${ground}`}
        style={{ width: 559 / s, height: h / s, transform: s === 1 ? undefined : `scale(${s})`, "--z": 1 / s, ...style } as CSSProperties}
      >
        {section ? <div className={section} style={sectionStyle}>{children}</div> : children}
      </div>
    </KFit>
  );
}

/** Kicker, title and the inlaid rose divider that follow the top of every section. */
function Heading({ kicker, title, em, short }: { kicker?: string; title?: string; em?: string; short?: boolean }) {
  return (
    <div className="hd">
      {kicker && <div className="kick center">{kicker}</div>}
      {title && !short && (
        <h2 className="title center">
          <span>{title}</span> <em>{em}</em>
        </h2>
      )}
      <Art src="divider.webp" className="jb-div" />
    </div>
  );
}

/** The names in the order of the invitation (the bride's name first when `brideFirst` is set). */
const order = (p: Pp) => (p.brideFirst ? [p.bride, p.groom] : [p.groom, p.bride]);

/* ───────────────────────────── 2 · the invitation ───────────────────────────── */

function InvitePage({ x }: { x: Ctx }) {
  const { p, c } = x;
  const [first, second] = order(p);
  const v = p.data.venue;
  const bride = p.brideParents ? `${c.daughterOf} ${p.brideParents}` : "";
  const groom = p.groomParents ? `${c.sonOf} ${p.groomParents}` : "";
  const parents = (p.brideFirst ? [bride, groom] : [groom, bride]).filter(Boolean).join("\n");
  const venue = [v?.name, cityShort(p)].filter(Boolean).join(", ");
  return (
    <Page size={p.size} ground="g-marble" s={0.82}>
      <Art src="lantern.webp" className="jb-lantern a" />
      <Art src="lantern.webp" className="jb-lantern b" />
      <div className="kj-col" style={{ paddingTop: 58 }}>
        <div className="card">
          <Art src="rose.webp" className="medal" />
          <p className="pre">
            <Lines text={c.invitePre} />
          </p>
          {parents && (
            <p className="parents">
              <Lines text={parents} />
            </p>
          )}
          <div className="cnames">
            <span>{first}</span> <i>&amp;</i> <span>{second}</span>
          </div>
          <p className="line">{c.inviteLine}</p>
          {p.data.date && <div className="cdate">{dateText(p.data.date, p.locale)}</div>}
          {venue && <p className="venue">{venue}</p>}
        </div>
        <Art src="rose-bush.webp" className="jb-bush" />
      </div>
    </Page>
  );
}

/* ───────────────────────────── 3 · the date ───────────────────────────── */

/** The scratch card of the website, already scratched: the weekday, the date and the time over the reflecting pool. */
function DatePage({ x }: { x: Ctx }) {
  const { p, c, locale } = x;
  const moment = weddingMoment(p.data);
  if (!p.data.date || !moment) return null;
  const ui = cultureUi[locale];
  const hasTime = p.data.events.some((e) => e.kind === "ceremony" && e.startsAt);
  const text = dateText(p.data.date, locale);
  const weekday = new Intl.DateTimeFormat(`${locale}-IN`, { weekday: "long", timeZone: "Asia/Kolkata" }).format(new Date(moment));
  const day = text.toLowerCase().includes(weekday.toLowerCase()) ? undefined : weekday;
  const time = hasTime ? onwardsTime(moment, locale, ui.onwards) : undefined;
  // The website's section is 751 px tall (without the countdown it ends sooner): its content is centred on the page.
  const lift = Math.max(0, (x.h - 751) / 2);
  return (
    <Page size={p.size} ground="" section="count-sec" sectionStyle={{ paddingTop: 56 + lift }}>
      <>
        <div className="jb-pool" aria-hidden="true">
          <Art src="pool.webp" />
        </div>
        <div className="jb-lamps" aria-hidden="true" style={{ bottom: 15 + lift }}>
          {[0, 1, 2, 3].map((i) => (
            <i style={{ left: `${8 + i * 26}%` }} key={i}>
              <Art src="lamp.webp" />
            </i>
          ))}
        </div>
        <div className="wrap center">
          <div className="kick center">{c.countdownKicker}</div>
          <h2 className="title">{c.countdownTitle}</h2>
          <Art src="divider.webp" className="jb-div" />
          <div className="jb-sdf">
            <Art src="scratch-frame.webp" className="sf" />
            <div className="sdc">
              <div className="u">
                {day && <div className="day">{day}</div>}
                <div className="date">{text}</div>
                <div className="rule" />
                {time && <div className="time">{time}</div>}
              </div>
            </div>
          </div>
        </div>
      </>
    </Page>
  );
}

/* ───────────────────────────── 4 · the couple ───────────────────────────── */

const FRAME_W = 300;

function Person({ x, who }: { x: Ctx; who: "bride" | "groom" }) {
  const { p } = x;
  const t = siteStrings(x.locale);
  const person = p.data[who];
  const name = who === "bride" ? p.bride : p.groom;
  const photo = siteUrl(person.photo);
  const parents = who === "bride" ? p.brideParents : p.groomParents;
  const bio = tr(person.bio, x.locale);
  return (
    <figure className={`person ${who}`} style={{ width: FRAME_W }}>
      <div className="pframe">
        <div className={photo ? "ph" : "ph empty"}>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo
            <img src={photo} alt={name} />
          ) : (
            <Art src={who === "bride" ? "rose.webp" : "urn.webp"} className="fallback" />
          )}
        </div>
        <Art src={`${who}-frame.webp`} className="fr" />
      </div>
      <figcaption>
        <h3>{name}</h3>
        {parents && (
          <p className="pline">
            {who === "bride" ? t.daughterOf : t.sonOf} {parents}
          </p>
        )}
        {bio && (
          <p className="pabout">
            <Lines text={bio} />
          </p>
        )}
      </figcaption>
    </figure>
  );
}

/** The bride under the rose garland and the website's heading; the groom on the next page behind the "&" rose. */
function couplePages(x: Ctx): ReactNode[] {
  const { p, c } = x;
  const s = 0.78;
  const w = 559 / s;
  const garland = w * 1.1;
  const wide = { width: garland } as CSSProperties;
  return [
    <Page size={p.size} ground="g-marble2" s={s} key="b">
      <Art src="garland.webp" className="jb-garland" style={wide} />
      <div className="kj-col" style={{ paddingTop: garland * 0.3 + 12 }}>
        <Heading kicker={c.coupleKicker} title={c.coupleTitle} em={c.coupleTitleEm} />
        <div style={{ marginTop: 22 }}>
          <Person x={x} who="bride" />
        </div>
      </div>
    </Page>,
    <Page size={p.size} ground="g-marble2" s={s} key="g">
      <div className="kj-col" style={{ justifyContent: "center" }}>
        <div className="kj-amp big">
          <Art src="rose.webp" />
          <i>&amp;</i>
        </div>
        <div style={{ marginTop: 14 }}>
          <Person x={x} who="groom" />
        </div>
        <Art src="divider.webp" className="jb-div" style={{ marginTop: 26 }} />
      </div>
    </Page>,
  ];
}

/* ───────────────────────────── 5 · the families ───────────────────────────── */

function Fam({ x, f, i }: { x: Ctx; f: WeddingData["families"][number]; i: number }) {
  const { p, c } = x;
  const bride = (i === 0) === !!p.brideFirst; // the first family is the groom's side unless the bride's name comes first
  const photo = siteUrl(f.photo);
  const title = tr(f.title, x.locale);
  return (
    <div className="kj-fcol">
      {photo && (
        <div className={`fphoto ${bride ? "b" : "g"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the family's own photo */}
          <img className="ph" src={photo} alt={title} />
          <Art src={bride ? "family-frame-bride.webp" : "family-frame-groom.webp"} className="fr" />
        </div>
      )}
      <div className="kj-fam">
        <small>{bride ? c.brideFamily : c.groomFamily}</small>
        <h3>{title}</h3>
        <p>
          <Lines text={f.members.join("\n")} />
        </p>
        <Art src="divider.webp" className="fdiv" />
      </div>
    </div>
  );
}

function familyPages(x: Ctx): ReactNode[] {
  const { p, c } = x;
  const fams = p.data.families;
  if (fams.length === 0) return [];
  const blessing = tr(p.data.blessedBy, x.locale);
  // Two plaques side by side; a family portrait makes a plaque too tall for that, so a family with a portrait gets a page of its own.
  type F = { f: WeddingData["families"][number]; i: number };
  const chunks: F[][] = [];
  let pair: F[] = [];
  fams.forEach((f, i) => {
    if (siteUrl(f.photo)) {
      if (pair.length) chunks.push(pair);
      pair = [];
      chunks.push([{ f, i }]);
    } else {
      pair.push({ f, i });
      if (pair.length === 2) {
        chunks.push(pair);
        pair = [];
      }
    }
  });
  if (pair.length) chunks.push(pair);
  return chunks.map((chunk, n) => (
    <Page size={p.size} ground="g-marble" key={n} s={chunk.some(({ f }) => siteUrl(f.photo)) ? 0.82 : 1}>
      <div className="kj-col" style={{ paddingTop: 44, justifyContent: n === 0 ? undefined : "center", paddingBottom: 30 }}>
        {n === 0 ? <Heading kicker={c.familiesKicker} title={c.familiesTitle} em={c.familiesTitleEm} /> : <Heading kicker={c.familiesKicker} short />}
        {n === 0 && <Art src="peacocks.webp" className="jb-peacocks" />}
        <div className="kj-wfam">
          {chunk.map(({ f, i }) => (
            <Fam x={x} f={f} i={i} key={i} />
          ))}
        </div>
        {blessing && n === chunks.length - 1 && <p className="blessing" style={{ marginTop: 26, padding: "0 40px" }}>{blessing}</p>}
      </div>
    </Page>
  ));
}

/* ───────────────────────────── 6 · the celebrations ───────────────────────────── */

/** Which of the eight arch icons a celebration gets: its name first (as the website reads it), then its kind. */
const ICONS: [string, RegExp][] = [
  ["engagement", /engage|\bring\b|sagai|roka|mangni|nischay/i],
  ["mehendi", /mehend|mehndi|henna|maenz/i],
  ["haldi", /haldi|\btel\b|pithi|holud|turmeric|ubtan|manjha/i],
  ["sangeet", /sangeet|garba|music|cocktail|party|jago|dandiya|qawwali|mehfil/i],
  ["vidaai", /vidaai|vidai|bidaai|rukhsati|farewell/i],
  ["reception", /reception|walima|valima|dinner/i],
  ["nikah", /nikah|nikaah|aqd/i],
  ["shaadi", /shaadi|wedding|phera|vivah|lagna|biya|kalyan|anand karaj|thirumanam|marriage|ceremony/i],
];
const BY_KIND: Record<string, string> = { haldi: "haldi", mehndi: "mehendi", sangeet: "sangeet", garba: "sangeet", ceremony: "shaadi", reception: "reception" };

function archIcon(e: WeddingData["events"][number], locale: Pp["locale"]): string {
  const name = `${tr(e.name, "en")} ${tr(e.name, locale)}`;
  return ICONS.find(([, re]) => re.test(name))?.[0] ?? BY_KIND[e.kind] ?? "";
}

function Arch({ x, e, i, lower }: { x: Ctx; e: WeddingData["events"][number]; i: number; lower?: boolean }) {
  const name = tr(e.name, x.locale);
  const when = e.startsAt ? eventWhen(e.startsAt, x.locale) : null;
  const note = tr(e.description, x.locale);
  const icon = archIcon(e, x.locale);
  return (
    <article className={`arch in${e.kind === "ceremony" ? " main" : ""}`} style={{ "--i": i, marginTop: lower ? 52 : 0 } as CSSProperties}>
      <div className="aw">
        <Art src="event-arch.webp" className="ar" />
        <i className="lampglow" />
        <div className="atx">
          {icon && <Art src={`icon-${icon}.webp`} className="ico" />}
          {when && (
            <small>
              {when.day}
              {when.time && ` · ${when.time}`}
            </small>
          )}
          <h3>{name}</h3>
          {e.venue && <p className="v">{e.venue}</p>}
          {e.dressCode && <p className="d">{e.dressCode}</p>}
          {note && (
            <p className="n">
              <Lines text={note} />
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

function eventPages(x: Ctx): ReactNode[] {
  const { p, c } = x;
  const events = p.data.events;
  if (events.length === 0) return [];
  const n = eventsCount(events.length, x.locale);
  const chunks: { e: WeddingData["events"][number]; i: number }[][] = [];
  for (let i = 0; i < events.length; i += 2) chunks.push(events.slice(i, i + 2).map((e, j) => ({ e, i: i + j })));
  return chunks.map((chunk, k) => (
    <Page size={p.size} ground="" section="events-sec" key={k}>
      <div className="kj-col" style={{ paddingTop: 44, justifyContent: k === 0 ? undefined : "center", paddingBottom: 30 }}>
        {k === 0 ? (
          <>
            <Heading kicker={c.eventsKicker} title={c.eventsTitle.replace("{n}", n)} em={c.eventsTitleEm.replace("{n}", n)} />
            <p className="center hintline">{c.eventsHint}</p>
          </>
        ) : (
          <Heading kicker={c.eventsKicker} short />
        )}
        <div className="kj-arches">
          {chunk.map(({ e, i }, j) => (
            <Arch x={x} e={e} i={i} lower={chunk.length > 1 && j === 1} key={e.id} />
          ))}
        </div>
      </div>
    </Page>
  ));
}

/* ───────────────────────────── 7 · the story ───────────────────────────── */

function storyPages(x: Ctx): ReactNode[] {
  const { p, c } = x;
  const lead = tr(p.data.story, x.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return [];
  const photo = siteUrl(p.data.storyPhoto) ?? siteUrl(p.data.gallery[0]?.url);
  const s = 0.87;
  const out: ReactNode[] = [
    <Page size={p.size} ground="g-marble2" s={s} key="a">
      <div className="kj-col" style={{ paddingTop: 40, paddingBottom: 28 }}>
        <Heading kicker={c.storyKicker} title={c.storyTitle} em={c.storyTitleEm} />
        {lead && (
          <p className="lead center kj-panel">
            <Lines text={lead} />
          </p>
        )}
        <div className="kj-jwrap">
          <div className="jwin">
            <div className="jph">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo
                <img src={photo} alt="" />
              ) : (
                <Art src="couple-pavilion.webp" />
              )}
            </div>
            <div className="jframe" />
          </div>
        </div>
      </div>
    </Page>,
  ];
  if (steps.length > 0) {
    const per = 4;
    const chunks: (typeof steps)[] = [];
    for (let i = 0; i < steps.length; i += per) chunks.push(steps.slice(i, i + per));
    chunks.forEach((chunk, k) => {
      const last = k === chunks.length - 1;
      // the pavilion picture closes the story when the page has room for it and the window above did not use it already
      const pavilion = last && !!photo && chunk.length <= 3;
      out.push(
        <Page size={p.size} ground="g-marble2" s={s} key={`t${k}`}>
          <div className="kj-col" style={{ paddingTop: 44, paddingBottom: 28, justifyContent: pavilion ? undefined : "center" }}>
            <Heading kicker={c.storyKicker} short />
            <ul className="wtl" style={{ width: "100%", padding: "0 28px" }}>
              {chunk.map((m, i) => (
                <li key={i}>
                  <b>{tr(m.label, x.locale)}</b>
                  <span>
                    <strong>{tr(m.title, x.locale)}</strong>
                    {tr(m.text, x.locale)}
                  </span>
                </li>
              ))}
            </ul>
            {pavilion && (
              <div className="jb-pav">
                <Art src="couple-pavilion.webp" />
              </div>
            )}
          </div>
        </Page>,
      );
    });
  }
  return out;
}

/* ───────────────────────────── 8 · the gallery ───────────────────────────── */

type Shot = { url: string; caption?: string; n: number };

function Jharokha({ g, w }: { g: Shot; w: number }) {
  return (
    <figure className="jhar in" style={{ width: w, margin: 0, translate: "none" }}>
      <div className="jw">
        {/* eslint-disable-next-line @next/next/no-img-element -- the couple's own photo */}
        <img className="photo" src={g.url} alt={g.caption ?? ""} />
        <Art src="gallery-frame.webp" className="frame" />
        {g.n % 3 === 1 && <Art src={`${g.n % 2 ? "bulbul-2" : "bulbul-4"}.webp`} className={`perch${g.n % 2 ? "" : " flip"}`} />}
      </div>
      {g.caption && <figcaption>{g.caption}</figcaption>}
    </figure>
  );
}

function galleryPages(x: Ctx): ReactNode[] {
  const { p, c } = x;
  const shots: Shot[] = p.data.gallery.flatMap((g, n) => {
    const url = siteUrl(g.url);
    return url ? [{ url, caption: g.alt, n }] : [];
  });
  if (shots.length === 0) return [];
  // The first page carries the heading and two frames; the following pages hold four (or what is left).
  const groups: Shot[][] = [shots.slice(0, 2)];
  for (let i = 2; i < shots.length; i += 4) groups.push(shots.slice(i, i + 4));
  return groups.map((group, k) => {
    const w = group.length === 1 ? 318 : k === 0 ? 262 : 244;
    // two columns, the right one hanging lower like the website's staggered frames
    const left = group.filter((_, i) => i % 2 === 0);
    const right = group.filter((_, i) => i % 2 === 1);
    return (
      <Page size={p.size} ground="g-marble" key={k}>
        <div className="kj-col" style={{ paddingTop: k === 0 ? 44 : 34, paddingBottom: 24, justifyContent: k === 0 ? undefined : "center" }}>
          {k === 0 && <Heading kicker={c.galleryKicker} title={c.galleryTitle} em={c.galleryTitleEm} />}
          <div className="kj-jgal" style={{ marginTop: k === 0 ? 34 : 0 }}>
            <div className="col">
              {left.map((g) => (
                <Jharokha g={g} w={w} key={g.n} />
              ))}
            </div>
            {right.length > 0 && (
              <div className="col" style={{ marginTop: k === 0 ? 74 : 46 }}>
                {right.map((g) => (
                  <Jharokha g={g} w={w} key={g.n} />
                ))}
              </div>
            )}
          </div>
        </div>
      </Page>
    );
  });
}

/* ───────────────────────────── 9 · the venue ───────────────────────────── */

function Qr({ svg, size, label }: { svg: string; size: number; label?: ReactNode }) {
  return (
    <div className="kj-qrbox" style={{ width: size }}>
      <div className="kj-qr" style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />
      {label && <div className="cap">{label}</div>}
    </div>
  );
}

/** The map tablet of the website: the venue written on its marble, with the map's QR code where the map embed was. */
function venuePages(x: Ctx): ReactNode[] {
  const { p, c } = x;
  const v = p.data.venue;
  if (!v || (!v.name && !v.address)) return [];
  const scan = kankotriStrings[x.locale].scan;
  // The plaque inside the tablet is about 245 x 370 px: a long name or address is set smaller so it all stays on the marble.
  const long = (v.name?.length ?? 0) > 24 || (v.address?.length ?? 0) > 70;
  return [
    <Page size={p.size} ground="g-marble2" key="v">
      <div className="kj-col" style={{ paddingTop: 44 }}>
        <Heading kicker={c.venueKicker} title={c.venueTitle} em={c.venueTitleEm} />
        <div className="kj-tab">
          <div className={long ? "vt sm" : "vt"}>
            {v.name && <h3>{v.name}</h3>}
            {v.address && <p>{v.address}</p>}
            {p.mapQrSvg && <Qr svg={p.mapQrSvg} size={long ? 96 : 118} label={scan} />}
          </div>
        </div>
      </div>
    </Page>,
  ];
}

/* ───────────────────────────── 10 · RSVP ───────────────────────────── */

function rsvpPages(x: Ctx): ReactNode[] {
  const { p, c, locale } = x;
  if (!p.data.rsvp.enabled) return [];
  const deadline = p.data.rsvp.deadline;
  const contacts = p.data.contacts.slice(0, 4);
  if (!deadline && contacts.length === 0 && !p.qrSvg) return [];
  const copy = PRINT_COPY[locale];
  // Contacts need room: the fountain is drawn smaller and higher when there are several.
  const tight = contacts.length > 1;
  const list = (
    <>
      <small>{copy.queries}</small>
      {contacts.map((k, i) => (
        <p key={i}>
          <span>{[k.name, tr(k.role, locale)].filter(Boolean).join(" · ")}</span>
          <b>{k.phone.replace(/^\+91/, "+91 ")}</b>
        </p>
      ))}
    </>
  );
  return [
    <Page size={p.size} ground="" section="rsvp-sec" key="r">
      <div className="kj-col" style={{ paddingTop: tight ? 26 : 62 }}>
        <div className="basin" aria-hidden="true" style={tight ? { width: 290, marginBottom: 8 } : undefined}>
          <Art src="jet.webp" className="jet" />
          <Art src="basin.webp" className="bs" />
          {[1, 4, 6].map((n, i) => (
            <Art src={`petal-${n}.webp`} className="fp" style={{ "--x": `${34 + i * 14}%`, "--y": `${44 + (i % 2) * 8}%` } as CSSProperties} key={n} />
          ))}
        </div>
        <Heading kicker={c.rsvpKicker} title={c.rsvpTitle} em={c.rsvpTitleEm} />
        {deadline && (
          <p className="center muted" style={{ marginTop: 12 }}>
            {c.rsvpRespondBy} {longDate(deadline, locale)}
          </p>
        )}
        <div className="wform kj-rs" style={{ marginTop: tight ? 18 : 26 }}>
          {p.qrSvg && <Qr svg={p.qrSvg} size={tight ? 120 : 142} />}
          <div className="rt">
            <p className="sc">{copy.scanRsvp}</p>
            {contacts.length === 1 && <div className="ctl">{list}</div>}
          </div>
          {tight && <div className="ctl two">{list}</div>}
        </div>
      </div>
    </Page>,
  ];
}

/* ───────────────────────────── 11 · the finale ───────────────────────────── */

function FinalePage({ x }: { x: Ctx }) {
  const { p, c } = x;
  const [first, second] = order(p);
  const fw = (0.56 * x.h * 1000) / 1273;
  return (
    <Page size={p.size} ground="" section="finale lit">
      <>
        <div className="stage" aria-hidden="true">
          <Art src="night-lit.webp" className="lit" />
        </div>
        <div className="in">
          <div className="kick center">{c.finaleKicker}</div>
          <div className="farch" style={{ "--fw": `${fw}px` } as CSSProperties}>
            <Art src="names-arch.webp" className="fa" />
            <div className="names">
              <span>{first}</span>
              <i>&amp;</i>
              <span>{second}</span>
            </div>
          </div>
          <p className="fline">{c.finaleLine}</p>
          <p className="fbless">{c.finaleBlessing}</p>
        </div>
      </>
    </Page>
  );
}

/* ───────────────────────────── the page list ───────────────────────────── */

const SECTION_ART_W = 560;

/** Every `.kj` rule: what the website leaves to the viewport, to scripts and to animation is fixed here for the printed page. */
const CSS = `
${P}{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;-webkit-font-smoothing:antialiased}
${P} *,${P} *::before,${P} *::after{animation:none!important;transition:none!important}
${P}.g-marble{background:linear-gradient(rgba(251,248,242,.8),rgba(251,248,242,.8)),url(${A}/pattern-marble.webp) center/calc(360px * var(--z)) repeat #FBF8F2}
${P}.g-marble2{background:linear-gradient(rgba(246,241,233,.86),rgba(246,241,233,.86)),url(${A}/pattern-marble.webp) center/calc(360px * var(--z)) repeat #F4EFE6}
${P} .kj-col{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center}
${P} .hd{position:relative;z-index:2;width:100%;text-align:center;padding:0 16px}
${P} .title{font-size:41.37px}
${P} .jb-div{width:320px;margin:12px auto 0}
${P} .kick{margin-bottom:16px}
/* invitation */
${P} .jb-lantern{width:56px;left:auto;right:auto}
${P} .jb-lantern.a{left:21px}
${P} .jb-lantern.b{right:21px}
${P} .card{--cw:470px;background:none;filter:none}
${P} .card::before{content:"";position:absolute;inset:0;z-index:-1;background:url(${A}/invite-card-fill.webp) center/100% 100% no-repeat;filter:drop-shadow(0 26px 34px rgba(30,40,30,.26))}
${P} .jb-bush{width:${SECTION_ART_W}px;max-width:none;margin-top:-47px}
/* the date */
${P} .count-sec{position:absolute;inset:0;padding:56px 28px 0}
${P} .jb-lamps{height:60px}
${P} .jb-lamps i{width:54px}
${P} .jb-sdf{width:514px;margin-top:50px}
${P} .sdc{position:absolute;left:10.4%;right:10.4%;top:16.8%;bottom:12.6%;z-index:1;border-radius:3px;overflow:hidden;isolation:isolate;background:radial-gradient(130% 120% at 20% 0%,#FFFDF8,#F9F1E7 60%,#F1E6D6);box-shadow:0 26px 60px -30px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.06)}
${P} .sdc .u{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;gap:2px;padding:6px;text-align:center;color:#24302A}
${P} .sdc .day{font:700 9.5px/1 var(--f-b);letter-spacing:.34em;text-transform:uppercase;opacity:.62}
${P} .sdc .date{font-family:var(--f-d);font-size:33.54px;font-weight:600;line-height:1.1;letter-spacing:.02em}
${P} .sdc .rule{width:54px;height:1px;background:#9E1B32;opacity:.7;margin:2px 0}
${P} .sdc .time{font:600 10.5px/1.5 var(--f-b);letter-spacing:.14em;text-transform:uppercase;opacity:.72}
/* the couple */
${P} .jb-garland{left:50%;top:-4px}
${P} .person{margin:0}
${P} .person h3{font-size:62px}
${P} .kj-amp{display:flex;flex-direction:column;align-items:center}
${P} .kj-amp img{width:92px}
${P} .kj-amp i{font-family:var(--f-s);font-style:normal;font-size:60px;color:var(--accent-2);line-height:.8;margin-top:-2px}
${P} .kj-amp.big img{width:120px}
${P} .kj-amp.big i{font-size:78px}
/* the families */
${P} .jb-peacocks{display:block;width:492px;max-width:none;margin:20px auto 0}
${P} .kj-wfam{display:flex;justify-content:center;align-items:flex-start;gap:16px;width:100%;padding:0 14px;margin-top:10px}
${P} .kj-fcol{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:14px}
${P} .fphoto{position:relative;width:262px;aspect-ratio:1000/708}
${P} .fphoto .ph{position:absolute;left:10%;top:17%;width:80%;height:69%;object-fit:cover;border-radius:2px}
${P} .fphoto.g{aspect-ratio:1000/691}
${P} .fphoto.g .ph{left:11.5%;top:17.5%;width:77%;height:68%}
${P} .fphoto .fr{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 16px 20px rgba(30,40,30,.22))}
${P} .kj-fam{position:relative;isolation:isolate;width:262px;aspect-ratio:760/1003;padding:30% 16% 10%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
${P} .kj-fam::before{content:"";position:absolute;inset:0;z-index:-1;background:url(${A}/family-plaque.webp) center/100% 100% no-repeat;filter:drop-shadow(0 18px 22px rgba(30,40,30,.2))}
${P} .kj-fam small{font-family:var(--f-k);color:var(--accent-2);font-size:9.5px;letter-spacing:.18em;line-height:1.5}
${P} .kj-fam h3{font-family:var(--f-s);font-weight:400;font-size:36px;line-height:1.1;color:var(--ruby);margin:6px 0 8px}
${P} .kj-fam p{color:var(--ink-2);font-size:13px;line-height:1.5}
${P} .kj-fam .fdiv{width:84%;margin:12px auto 0}
${P} .blessing{font-size:19px;text-align:center}
/* the celebrations */
${P} .events-sec{position:absolute;inset:0}
${P} .kj-arches{display:flex;justify-content:center;align-items:flex-start;gap:8px;margin-top:34px}
${P} .arch{width:268px}
${P} .arch .ico{width:58px;margin-bottom:4px}
${P} .arch small{font-size:9.5px}
${P} .arch h3{font-size:34px}
${P} .arch p{font-size:13px}
${P} .arch .n{font-size:12.5px}
/* the story */
${P} .lead{font-size:16px}
${P} .kj-panel{position:relative;width:503px;padding:16px 12px;margin-top:18px;border:44.7px solid transparent;border-image:url(${A}/story-panel.webp) 120 118 128 118 stretch;background:rgba(253,250,244,.92);background-clip:padding-box;color:var(--ink)}
${P} .kj-jwrap{flex:1 1 0;min-height:0;width:100%;padding:24px 0 14px;display:flex;justify-content:center}
${P} .jwin{width:auto;height:100%;margin:0;aspect-ratio:800/1238}
${P} .wtl{margin-top:26px}
${P} .wtl li{grid-template-columns:78px 1fr;gap:18px}
${P} .wtl b{font-size:28px}
${P} .jb-pav{width:280px;margin:30px auto 0}
/* the gallery */
${P} .kj-jgal{display:flex;justify-content:center;align-items:flex-start;gap:20px}
${P} .kj-jgal .col{display:flex;flex-direction:column;align-items:center;gap:6px}
${P} .jhar figcaption{font-size:16px}
/* the venue */
${P} .kj-tab{position:relative;width:420px;aspect-ratio:900/1174;margin:26px auto 0}
${P} .kj-tab::before{content:"";position:absolute;inset:0;background:url(${A}/map-tablet.webp) center/100% 100% no-repeat;filter:drop-shadow(0 22px 26px rgba(30,40,30,.25))}
${P} .kj-tab .vt{position:absolute;left:21%;right:20%;top:17%;bottom:15%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
${P} .kj-tab .vt h3{font-family:var(--f-s);font-weight:400;font-size:40px;line-height:1.1;color:var(--ruby);margin:0 0 8px}
${P} .kj-tab .vt p{font-size:16px;line-height:1.5;color:var(--ink-2);margin:0}
${P} .kj-tab .vt.sm h3{font-size:27px;margin-bottom:6px}
${P} .kj-tab .vt.sm p{font-size:13.5px;line-height:1.4}
${P} .kj-tab .vt .kj-qrbox{margin-top:14px}
${P} .kj-tab .vt.sm .kj-qrbox{margin-top:10px}
${P} .kj-tab .vt .kj-qrbox .cap{margin-top:10px;max-width:170px;font-size:9px}
${P} .kj-qrbox{margin-top:18px;display:flex;flex-direction:column;align-items:center}
${P} .kj-qr{background:#fff;padding:7px;border-radius:4px;box-shadow:0 0 0 2px #C9A45C,0 0 0 6px rgba(251,248,242,.9),0 0 0 7px rgba(158,27,50,.35)}
${P} .kj-qr svg{width:100%;height:100%;display:block}
${P} .kj-qrbox .cap{margin-top:14px;max-width:190px;font-family:var(--f-k);font-size:9.5px;letter-spacing:.12em;line-height:1.5;color:var(--accent-2);text-transform:uppercase}
/* RSVP */
${P} .rsvp-sec{position:absolute;inset:0}
${P} .basin{width:420px;margin:0 auto 18px}
${P} .basin .jet{opacity:.9}
${P} .kj-rs{width:fit-content;max-width:500px;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:16px 24px;padding:22px 28px;margin-left:auto;margin-right:auto}
${P} .kj-rs .kj-qrbox{margin:0;flex:0 0 auto}
${P} .kj-rs .rt{flex:0 1 auto;min-width:0;max-width:250px;text-align:left}
${P} .kj-rs .sc{font-style:italic;font-size:18px;line-height:1.4;color:var(--emerald);margin:0}
${P} .kj-rs .ctl{margin-top:14px;padding-top:12px;border-top:1px solid rgba(158,27,50,.25)}
${P} .kj-rs .ctl small{display:block;font-family:var(--f-k);font-size:10px;letter-spacing:.16em;color:var(--accent-2);text-transform:uppercase}
${P} .kj-rs .ctl p{margin:5px 0 0;line-height:1.35}
${P} .kj-rs .ctl.two{flex:1 1 100%;display:grid;grid-template-columns:1fr 1fr;gap:0 18px;margin-top:0}
${P} .kj-rs .ctl.two small{grid-column:1/-1}
${P} .kj-rs .ctl span{display:block;font-size:14px;color:var(--ink-2)}
${P} .kj-rs .ctl b{display:block;font-family:var(--f-k);font-weight:400;font-size:15px;letter-spacing:.06em;color:var(--emerald)}
/* the finale */
${P} .finale{position:absolute;inset:0;min-height:0}
${P} .finale .stage{width:559px;height:994px}
${P} .farch{filter:none}
${P} .farch .fa{filter:drop-shadow(0 24px 34px rgba(0,0,0,.55))}
${P} .finale .fline{font-size:19px}
${P} .finale .fbless{font-size:40px}
`;

/** The page list of the "full invitation": one or more pages for each website section that is switched on and has content. */
export function jannatPages(p: Pp, cover: ReactNode): ReactNode[] {
  const c = jannatCopy[p.locale];
  const x: Ctx = { p, h: kVirtualH(p.size), c, locale: p.locale };
  const on = (key: string) => p.config.sections.some((s) => s.key === key && s.enabled);
  const pages: ReactNode[] = [];
  if (on("hero")) pages.push(cover);
  const inner: ReactNode[] = [];
  if (on("invitation")) inner.push(<InvitePage x={x} key="invite" />);
  if (on("countdown")) {
    const d = DatePage({ x });
    if (d) inner.push(d);
  }
  if (on("couple")) inner.push(...couplePages(x));
  if (on("family")) inner.push(...familyPages(x));
  if (on("timeline")) inner.push(...eventPages(x));
  if (on("story")) inner.push(...storyPages(x));
  if (on("gallery")) inner.push(...galleryPages(x));
  if (on("venue")) inner.push(...venuePages(x));
  if (on("rsvp")) inner.push(...rsvpPages(x));
  if (on("footer")) inner.push(<FinalePage x={x} key="finale" />);
  // the shared style sheet rides on the first inner page (it applies to the whole document)
  if (inner.length > 0)
    inner[0] = (
      <>
        <style>{CSS}</style>
        {inner[0]}
      </>
    );
  return [...pages, ...inner];
}
