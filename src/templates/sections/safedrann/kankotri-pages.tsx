import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { KankotriPagesProps } from "../extension";
import { longDate, safeUrl, tr } from "../../engine/style";
import { siteStrings } from "../../engine/strings";
import type { WeddingData } from "../../engine/types";
import { KFit, kVirtualH } from "../../kankotri/fit";
import { kankotriStrings } from "../../kankotri/strings";
import { cultureUi } from "../dsi/culture/ui";
import { dateText, eventWhen, eventsCount, onwardsTime, weddingMoment } from "../dsi/format";
import { SAFED_ART } from "./art";
import { safedCopy } from "./strings";

/**
 * Safed Rann "full invitation": one print page (or a few) for every section of the website, in the same artwork, fonts,
 * colours and words. Pages are built on `KFit` (a 559 px wide virtual page), reuse the website's class names so
 * `safedrann.css` styles them, and add `.ky` rules (scoped to the template) that replace everything the website leaves to
 * the viewport (vw/svh sizes), scripted reveals, animation and the interactive parts.
 *
 * Interactive parts: the salt slab becomes the revealed date; the reply card + potli + camel become the static card with the
 * potli, the reply-by date, the contacts and the wedding-site QR; the map embed becomes the venue written on the painted map of
 * Kutch with the map QR; the walking camels, flamingo flights, sky lanterns, music, countdown, gate, dock and share buttons
 * are not printed.
 */

const A = SAFED_ART;
const P = '[data-template="safedrann"].ky';

type Pp = KankotriPagesProps;
type Ctx = { p: Pp; h: number; c: (typeof safedCopy)["en"]; locale: Pp["locale"] };

const siteUrl = (u: string | null | undefined) => safeUrl(u) ?? (u && u.startsWith("/") && !u.startsWith("//") ? u : null);

/** Words only the printed card needs (the website has no such lines). Gujarati and Hindi are drafts for native review. */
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
function Page({ size, ground, section, sectionStyle, s = 1, children }: { size: Pp["size"]; ground: string; section?: string; sectionStyle?: CSSProperties; s?: number; children: ReactNode }) {
  const h = kVirtualH(size);
  return (
    <KFit size={size}>
      <div
        data-template="safedrann"
        data-family="culture"
        className={`ky ${ground}`}
        style={{ width: 559 / s, height: h / s, transform: s === 1 ? undefined : `scale(${s})`, "--z": 1 / s } as CSSProperties}
      >
        {section ? <div className={section} style={sectionStyle}>{children}</div> : children}
      </div>
    </KFit>
  );
}

/** Kicker, title and the Kutchi embroidery line that follow the top of every section. */
function Heading({ kicker, title, em, short }: { kicker?: string; title?: string; em?: string; short?: boolean }) {
  return (
    <div className="hd">
      {kicker && <div className="kick center">{kicker}</div>}
      {title && !short && (
        <h2 className="title center">
          <span>{title}</span> <em>{em}</em>
        </h2>
      )}
      <Art src="divider.webp" className="sr-div" />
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
  const venue = v ? [v.name, v.address].filter(Boolean).join(", ") : "";
  return (
    <Page size={p.size} ground="" section="invite-sec" s={0.84}>
      <Art src="bell.webp" className="sr-bell l" />
      <Art src="bell.webp" className="sr-bell r" />
      <div className="icard">
        <p className="ganesh">{c.ganesh}</p>
        <p className="shubh">{c.shubh}</p>
        <p className="pre">
          <Lines text={c.invitePre} />
        </p>
        {parents && (
          <p className="parents">
            <Lines text={parents} />
          </p>
        )}
        <div className="cnames">
          <span>{first}</span>
          <i>&amp;</i>
          <span>{second}</span>
        </div>
        <p className="line">{c.inviteLine}</p>
        {p.data.date && <div className="cdate">{dateText(p.data.date, p.locale)}</div>}
        {venue && <p className="venue">{venue}</p>}
      </div>
      <Art src="bandhani.webp" className="sr-bandhani" />
    </Page>
  );
}

/* ───────────────────────────── 3 · the date ───────────────────────────── */

/** The salt slab of the website, already brushed away: the weekday, the date and the time in the carved frame. */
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
  return (
    <Page size={p.size} ground="" section="count-sec">
      <>
        <div className="cs-birds" aria-hidden="true">
          <Art src="flamingo-1.webp" className="b1" />
          <Art src="flamingo-3.webp" className="b2" />
        </div>
        <div className="wrap center">
          <div className="kick center">{c.countdownKicker}</div>
          <h2 className="title">{c.countdownTitle}</h2>
          <Art src="divider.webp" className="sr-div" />
          <div className="sr-sdf">
            <Art src="scratch-frame.webp" className="sf" />
            <div className="sdc">
              <div className="u">
                {day && <div className="day">{day}</div>}
                <div className="date">{text}</div>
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

function Person({ x, who }: { x: Ctx; who: "bride" | "groom" }) {
  const { p } = x;
  const t = siteStrings(x.locale);
  const person = p.data[who];
  const name = who === "bride" ? p.bride : p.groom;
  const photo = siteUrl(person.photo);
  const parents = who === "bride" ? p.brideParents : p.groomParents;
  const bio = tr(person.bio, x.locale);
  return (
    <figure className={`person ${who}`}>
      <div className="pframe">
        <div className={photo ? "ph" : "ph empty"}>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element -- the couple's own photo
            <img src={photo} alt={name} />
          ) : (
            <Art src={who === "bride" ? "bhunga.webp" : "camel.webp"} className="fallback" />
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

/** The bride and the groom, each in the carved door frame against the sunset on the salt. */
function couplePages(x: Ctx): ReactNode[] {
  const { p, c } = x;
  const s = 0.8;
  const stage = (
    <div className="stage" aria-hidden="true">
      <Art src="rann-sunset.webp" />
    </div>
  );
  return [
    <Page size={p.size} ground="" section="couple-sec" s={s} key="b">
      {stage}
      <div className="ky-col" style={{ paddingTop: 56 }}>
        <Heading kicker={c.coupleKicker} title={c.coupleTitle} em={c.coupleTitleEm} />
        <div style={{ marginTop: 26 }}>
          <Person x={x} who="bride" />
        </div>
      </div>
    </Page>,
    <Page size={p.size} ground="" section="couple-sec" s={s} key="g">
      {stage}
      <div className="ky-col" style={{ justifyContent: "center" }}>
        <div className="amp">
          <b>&amp;</b>
        </div>
        <div style={{ marginTop: 18 }}>
          <Person x={x} who="groom" />
        </div>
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
    <div className="ky-fcol">
      {photo && (
        <div className={`fphoto ${bride ? "b" : "g"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- the family's own photo */}
          <img className="ph" src={photo} alt={title} />
          <Art src={bride ? "family-frame-bride.webp" : "family-frame-groom.webp"} className="fr" />
        </div>
      )}
      <div className="ky-fam">
        <small>{bride ? c.brideFamily : c.groomFamily}</small>
        <h3>{title}</h3>
        <p>
          <Lines text={f.members.join("\n")} />
        </p>
      </div>
    </div>
  );
}

function familyPages(x: Ctx): ReactNode[] {
  const { p, c } = x;
  const fams = p.data.families;
  if (fams.length === 0) return [];
  const blessing = tr(p.data.blessedBy, x.locale);
  const chunks: { f: WeddingData["families"][number]; i: number }[][] = [];
  for (let i = 0; i < fams.length; i += 2) chunks.push(fams.slice(i, i + 2).map((f, j) => ({ f, i: i + j })));
  return chunks.map((chunk, n) => (
    <Page size={p.size} ground="g-salt" key={n} s={0.85}>
      <div className="ky-col" style={{ paddingTop: n === 0 ? 100 : 52, justifyContent: n === 0 ? undefined : "center", paddingBottom: 30 }}>
        {n === 0 ? <Heading kicker={c.familiesKicker} title={c.familiesTitle} em={c.familiesTitleEm} /> : <Heading kicker={c.familiesKicker} short />}
        <div className="ky-wfam">
          {chunk.map(({ f, i }) => (
            <Fam x={x} f={f} i={i} key={i} />
          ))}
        </div>
        {blessing && n === chunks.length - 1 && (
          <p className="blessing" style={{ marginTop: 24, padding: "0 40px", textAlign: "center", fontSize: 19, color: "var(--ink-2)", fontStyle: "italic" }}>
            {blessing}
          </p>
        )}
      </div>
    </Page>
  ));
}

/* ───────────────────────────── 6 · the celebrations ───────────────────────────── */

/** Which of the seven embroidered badges a celebration gets: its name first (as the website reads it), then its kind. */
const ICONS: [string, RegExp][] = [
  ["ganesh", /mandap|muhurat|ganesh|ganpati|sthapana|graha shanti|puja|pooja/i],
  ["pithi", /pithi|haldi|turmeric|ubtan|tel\b/i],
  ["mehendi", /mehend|mehndi|henna/i],
  ["garba", /garba|raas|dandiya|sangeet|dayro|lok dayro|music/i],
  ["engagement", /engage|gol dhana|sagai|roka|ring|chundadi/i],
  ["reception", /reception|satkar|dinner|walima|party/i],
  ["hastmelap", /hast|melap|shaadi|lagna|wedding|phera|vivah|jaan|kanyadaan|ceremony|marriage/i],
];
const BY_KIND: Record<string, string> = { haldi: "pithi", mehndi: "mehendi", sangeet: "garba", garba: "garba", ceremony: "hastmelap", reception: "reception" };

function badge(e: WeddingData["events"][number], locale: Pp["locale"]): string {
  const name = `${tr(e.name, "en")} ${tr(e.name, locale)}`;
  return ICONS.find(([, re]) => re.test(name))?.[0] ?? BY_KIND[e.kind] ?? "";
}

function Niche({ x, e, lower }: { x: Ctx; e: WeddingData["events"][number]; lower?: boolean }) {
  const name = tr(e.name, x.locale);
  const when = e.startsAt ? eventWhen(e.startsAt, x.locale) : null;
  const note = tr(e.description, x.locale);
  const icon = badge(e, x.locale);
  return (
    <article className={`niche in${e.kind === "ceremony" ? " main" : ""}`} style={{ marginTop: lower ? 40 : 0 }}>
      <div className="nw">
        <Art src="event-niche.webp" className="nb" />
        {icon && <Art src={`icon-${icon}.webp`} className="ico" />}
        <div className="ntx">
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
  const chunks: WeddingData["events"][] = [];
  for (let i = 0; i < events.length; i += 2) chunks.push(events.slice(i, i + 2));
  return chunks.map((chunk, k) => (
    <Page size={p.size} ground="" section="events-sec" s={0.85} key={k}>
      <div className="stage" aria-hidden="true">
        <Art src="night-dark.webp" />
      </div>
      <div className="ky-col" style={{ paddingTop: 60, justifyContent: k === 0 ? undefined : "center", paddingBottom: 30 }}>
        {k === 0 ? (
          <>
            <Heading kicker={c.eventsKicker} title={c.eventsTitle.replace("{n}", n)} em={c.eventsTitleEm.replace("{n}", n)} />
            <p className="center hintline">{c.eventsHint}</p>
          </>
        ) : (
          <Heading kicker={c.eventsKicker} short />
        )}
        <div className="ky-niches">
          {chunk.map((e, j) => (
            <Niche x={x} e={e} lower={chunk.length > 1 && j === 1} key={e.id} />
          ))}
        </div>
      </div>
    </Page>
  ));
}

/* ───────────────────────────── 7 · the story ───────────────────────────── */

function StoryArt() {
  return (
    <div className="story-art">
      <figure className="sframe">
        <Art src="couple-camel.webp" className="ph" />
        <Art src="gallery-frame.webp" className="fr" />
      </figure>
      <Art src="rogan-tree.webp" className="sr-rogan" />
    </div>
  );
}

function storyPages(x: Ctx): ReactNode[] {
  const { p, c } = x;
  const lead = tr(p.data.story, x.locale);
  const steps = p.data.storyMilestones ?? [];
  if (!lead && steps.length === 0) return [];
  const s = 0.78;
  const out: ReactNode[] = [];
  if (lead) {
    // a long story keeps a page of its own; the painting and the tree of life follow on the next
    const long = lead.length > 420;
    out.push(
      <Page size={p.size} ground="g-salt" s={s} key="a">
        <div className="ky-col" style={{ paddingTop: 44, paddingBottom: 28, justifyContent: long ? undefined : undefined }}>
          <Heading kicker={c.storyKicker} title={c.storyTitle} em={c.storyTitleEm} />
          <p className="lead ky-cloth">
            <Lines text={lead} />
          </p>
          {!long && <StoryArt />}
        </div>
      </Page>,
    );
    if (long)
      out.push(
        <Page size={p.size} ground="g-salt" s={s} key="art">
          <div className="ky-col" style={{ justifyContent: "center" }}>
            <StoryArt />
          </div>
        </Page>,
      );
  } else {
    // no story text, but a timeline: the heading comes with it
  }
  const per = 4;
  const chunks: (typeof steps)[] = [];
  for (let i = 0; i < steps.length; i += per) chunks.push(steps.slice(i, i + per));
  chunks.forEach((chunk, k) => {
    out.push(
      <Page size={p.size} ground="g-salt" s={s} key={`t${k}`}>
        <div className="ky-col" style={{ paddingTop: 44, paddingBottom: 28, justifyContent: "center" }}>
          {!lead && k === 0 ? <Heading kicker={c.storyKicker} title={c.storyTitle} em={c.storyTitleEm} /> : <Heading kicker={c.storyKicker} short />}
          <ul className="wtl" style={{ width: 560 }}>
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
        </div>
      </Page>,
    );
  });
  return out;
}

/* ───────────────────────────── 8 · the gallery ───────────────────────────── */

type Shot = { url: string; caption?: string; n: number };

function Hanging({ g }: { g: Shot }) {
  return (
    <figure className="sph in">
      <i className="thread" />
      <div className="sw">
        {/* eslint-disable-next-line @next/next/no-img-element -- the couple's own photo */}
        <img className="photo" src={g.url} alt={g.caption ?? ""} />
        <Art src="gallery-frame.webp" className="frame" />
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
  // Frames hang in rows of three from the toran; two rows a page.
  const pages: Shot[][] = [];
  for (let i = 0; i < shots.length; i += 6) pages.push(shots.slice(i, i + 6));
  return pages.map((group, k) => (
    <Page size={p.size} ground="" section="sgal-sec" s={0.8} key={k}>
      <div className="sr-toran" aria-hidden="true" />
      <div className="ky-col" style={{ paddingTop: k === 0 ? 108 : 120, justifyContent: k === 0 ? undefined : "center", paddingBottom: 20 }}>
        {k === 0 && <Heading kicker={c.galleryKicker} title={c.galleryTitle} em={c.galleryTitleEm} />}
        <div className="ky-sgal" style={{ marginTop: k === 0 ? 26 : 0 }}>
          {group.map((g) => (
            <Hanging g={g} key={g.n} />
          ))}
        </div>
      </div>
    </Page>
  ));
}

/* ───────────────────────────── 9 · the venue ───────────────────────────── */

function Qr({ svg, size, label }: { svg: string; size: number; label?: ReactNode }) {
  return (
    <div className="ky-qrbox" style={{ width: size }}>
      <div className="ky-qr" style={{ width: size, height: size }} dangerouslySetInnerHTML={{ __html: svg }} />
      {label && <div className="cap">{label}</div>}
    </div>
  );
}

/** The old hand-painted map of Kutch of the website: the venue written in its blank middle, with the map's QR code where the map embed was. */
function venuePages(x: Ctx): ReactNode[] {
  const { p, c } = x;
  const v = p.data.venue;
  if (!v || (!v.name && !v.address)) return [];
  const scan = kankotriStrings[x.locale].scan;
  const long = (v.name?.length ?? 0) > 22 || (v.address?.length ?? 0) > 60;
  return [
    <Page size={p.size} ground="g-salt" s={0.9} key="v">
      <div className="ky-col" style={{ paddingTop: 44 }}>
        <Heading kicker={c.venueKicker} title={c.venueTitle} em={c.venueTitleEm} />
        <div className="ky-map" style={{ marginTop: 20 }}>
          <div className={long ? "vt sm" : "vt"}>
            {v.name && <h3>{v.name}</h3>}
            {v.address && <p>{v.address}</p>}
            {p.mapQrSvg && <Qr svg={p.mapQrSvg} size={long ? 84 : 100} label={scan} />}
          </div>
        </div>
      </div>
      <div className="cart-road" aria-hidden="true">
        <Art src="camel-cart.webp" className="cart" />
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
    <Page size={p.size} ground="" section="rsvp-sec" s={0.9} key="r">
      <div className="stage" aria-hidden="true">
        <Art src="rann-moon.webp" />
      </div>
      <div className="ky-col" style={{ paddingTop: 44 }}>
        <Heading kicker={c.rsvpKicker} title={c.rsvpTitle} em={c.rsvpTitleEm} />
        {deadline && (
          <p className="center muted" style={{ marginTop: 12 }}>
            {c.rsvpRespondBy} {longDate(deadline, locale)}
          </p>
        )}
        <div className="reply" aria-hidden="true">
          <div className="card">
            <Art src="reply-card.webp" className="rcb" />
            <small>{c.replyKicker}</small>
            <i className="rule" />
          </div>
          <Art src="potli.webp" className="potli" />
        </div>
        <div className="wform ky-rs">
          {p.qrSvg && <Qr svg={p.qrSvg} size={tight ? 112 : 132} />}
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
  return (
    <Page size={p.size} ground="" section="finale lit">
      <>
        <div className="stage" aria-hidden="true">
          <Art src="night-lit.webp" className="lit" />
        </div>
        <div className="fl-birds" aria-hidden="true">
          <Art src="flamingo-1.webp" className="b1" />
          <Art src="flamingo-2.webp" className="b2" />
          <Art src="flamingo-3.webp" className="b3" />
        </div>
        <div className="in">
          <div className="kick center">{c.finaleKicker}</div>
          <div className="names">
            <span>{first}</span>
            <i>&amp;</i>
            <span>{second}</span>
          </div>
          <p className="fline">{c.finaleLine}</p>
          <p className="fbless">{c.finaleBlessing}</p>
        </div>
      </>
    </Page>
  );
}

/* ───────────────────────────── the page list ───────────────────────────── */

/** Every `.ky` rule: what the website leaves to the viewport, to scripts and to animation is fixed here for the printed page. */
const CSS = `
${P}{position:absolute;left:0;top:0;transform-origin:0 0;overflow:hidden;-webkit-font-smoothing:antialiased}
${P} *,${P} *::before,${P} *::after{animation:none!important;transition:none!important}
${P}.g-salt{background:linear-gradient(rgba(247,246,242,.8),rgba(247,246,242,.8)),url(${A}/pattern-salt.webp) center/calc(460px * var(--z)) repeat #F5F3EE}
${P} .ky-col{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;z-index:2}
${P} .hd{position:relative;z-index:2;width:100%;text-align:center;padding:0 16px}
${P} .title{font-size:41.37px}
${P} .sr-div{width:320px;margin:14px auto 2px}
${P} .kick{margin-bottom:16px}
${P} .invite-sec,${P} .count-sec,${P} .couple-sec,${P} .events-sec,${P} .sgal-sec,${P} .rsvp-sec,${P} .finale{position:absolute;inset:0;overflow:hidden}
/* invitation */
${P} .invite-sec{padding:70px 8px 0;display:flex;flex-direction:column;align-items:center}
${P} .sr-bell{width:56px}
${P} .sr-bell.l{left:10px}
${P} .sr-bell.r{right:10px}
${P} .icard{--cw:500px}
${P} .sr-bandhani{width:480px;margin-top:-26px}
/* the date */
${P} .count-sec{padding:150px 28px 0}
${P} .cs-birds img{opacity:1;width:120px}
${P} .cs-birds .b1{left:auto;right:22px;top:46px}
${P} .cs-birds .b2{left:18px;top:auto;bottom:60px;width:100px}
${P} .sr-sdf{width:526px;margin-top:30px}
${P} .sdc{position:absolute;left:12.8%;right:12.9%;top:19.2%;bottom:19%;z-index:2;overflow:hidden;isolation:isolate;background:radial-gradient(130% 120% at 20% 0%,#FFFFFF,#F4F6FA 60%,#E9EEF5)}
${P} .sdc .u{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;gap:4px;padding:6px;text-align:center;color:#1D2433}
${P} .sdc .day{font:500 9.5px/1 var(--f-k);letter-spacing:.3em;text-transform:uppercase;opacity:.7}
${P} .sdc .date{font-family:var(--f-d);font-size:30px;font-weight:400;letter-spacing:.04em;line-height:1.12;color:var(--indigo)}
${P} .sdc .time{font:500 11px/1.5 var(--f-b);letter-spacing:.1em;color:var(--accent-2)}
/* the couple */
${P} .couple-sec .stage{z-index:0}
${P} .person{margin:0;width:320px}
${P} .person h3{font-size:44px}
${P} .amp b{width:96px;font-size:52px}
/* the families */
${P} .ky-wfam{display:flex;justify-content:center;align-items:flex-start;gap:20px;width:100%;padding:0 10px;margin-top:26px}
${P} .ky-fcol{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:20px;width:300px}
${P} .fphoto{position:relative;width:300px;aspect-ratio:1000/731}
${P} .fphoto.g{aspect-ratio:1000/733}
${P} .fphoto .ph{position:absolute;left:16.9%;top:21.1%;width:66.2%;height:57%;object-fit:cover}
${P} .fphoto.g .ph{left:19%;top:23.5%;width:61.5%;height:49.8%}
${P} .fphoto .fr{position:absolute;inset:0;width:100%;height:100%;filter:drop-shadow(0 16px 20px rgba(40,30,20,.35))}
${P} .ky-fam{--pw:300px;position:relative;width:var(--pw);box-sizing:border-box;min-height:calc(var(--pw) * 1.24);border-style:solid;border-color:transparent;border-width:calc(var(--pw) * .164) calc(var(--pw) * .23) calc(var(--pw) * .158);
  border-image:url(${A}/family-plaque.webp) 125 175 120 fill / calc(var(--pw) * .164) calc(var(--pw) * .23) calc(var(--pw) * .158) stretch;padding:14px 4px 12px;filter:drop-shadow(0 20px 22px rgba(40,30,20,.35));display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
${P} .ky-fam small{font-family:var(--f-k);font-weight:500;color:var(--accent-2);font-size:11px;letter-spacing:.2em;text-transform:uppercase}
${P} .ky-fam h3{font-family:var(--f-d);font-weight:400;font-size:28px;letter-spacing:.04em;line-height:1.15;color:var(--red);margin:8px 0 10px}
${P} .ky-fam p{color:var(--ink-2);font-size:15px;line-height:1.45;margin:0}
/* the celebrations */
${P} .ky-niches{display:flex;justify-content:center;align-items:flex-start;gap:26px;margin-top:44px}
${P} .niche{width:300px}
${P} .niche h3{font-size:26px}
${P} .niche .n{font-size:14px}
${P} .niche p{font-size:15px}
/* the story */
${P} .ky-cloth{--sw:520px;position:relative;width:var(--sw);max-width:none;margin:26px auto 0;box-sizing:border-box;color:var(--ink);font-size:17px;line-height:1.55;text-align:center;border-style:solid;border-color:transparent;border-width:calc(var(--sw) * .12) calc(var(--sw) * .132);
  border-image:url(${A}/story-panel.webp) 132 145 fill / calc(var(--sw) * .12) calc(var(--sw) * .132) stretch;padding:8px 6px;filter:drop-shadow(0 16px 20px rgba(40,30,20,.25))}
${P} .wtl{margin:30px auto 0}
${P} .wtl li{grid-template-columns:90px 1fr}
${P} .wtl b{font-size:22px}
${P} .story-art{display:flex;flex-wrap:nowrap;justify-content:center;align-items:center;gap:26px;margin-top:30px}
${P} .sframe{width:320px}
${P} .sr-rogan{width:230px}
/* the gallery */
${P} .sgal-sec .sr-toran{height:112px}
${P} .ky-sgal{display:flex;flex-wrap:wrap;width:690px;gap:12px 30px;justify-content:center;align-items:flex-start}
${P} .sph{width:210px}
${P} .sph figcaption{font-size:24px}
/* the venue */
${P} .ky-map{position:relative;width:430px;aspect-ratio:900/1179;background:url(${A}/map.webp) center/100% 100% no-repeat;filter:drop-shadow(0 20px 24px rgba(40,30,20,.3))}
${P} .ky-map .vt{position:absolute;left:32%;right:24%;top:27%;bottom:30%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
${P} .ky-map .vt h3{font-family:var(--f-d);font-weight:400;font-size:23px;letter-spacing:.04em;line-height:1.15;color:var(--red);margin:0 0 8px}
${P} .ky-map .vt p{font-size:14.5px;line-height:1.4;color:var(--ink-2);margin:0}
${P} .ky-map .vt.sm h3{font-size:20px;margin-bottom:5px}
${P} .ky-map .vt.sm p{font-size:12.5px}
${P} .ky-map .vt .ky-qrbox{margin-top:12px}
${P} .ky-map .vt .ky-qrbox .cap{margin-top:8px;max-width:150px;font-size:9px}
${P} .cart-road{bottom:12px;height:90px}
${P} .cart-road .cart{left:auto;right:18px}
${P} .ky-qrbox{margin-top:18px;display:flex;flex-direction:column;align-items:center}
${P} .ky-qr{background:#fff;padding:7px;border-radius:2px;box-shadow:0 0 0 2px #D4A64A,0 0 0 5px rgba(247,246,242,.9),0 0 0 6px rgba(179,38,30,.45)}
${P} .ky-qr svg{width:100%;height:100%;display:block}
${P} .ky-qrbox .cap{margin-top:14px;max-width:190px;font-family:var(--f-k);font-weight:500;font-size:9.5px;letter-spacing:.14em;line-height:1.5;color:var(--accent-2);text-transform:uppercase}
/* RSVP */
${P} .reply{width:520px;margin:14px auto 14px}
${P} .ky-rs{width:fit-content;max-width:520px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:16px 24px;padding:22px 28px}
${P} .ky-rs .ky-qrbox{margin:0;flex:0 0 auto}
${P} .ky-rs .rt{flex:0 1 auto;min-width:0;max-width:250px;text-align:left}
${P} .ky-rs .sc{font-style:italic;font-size:17px;line-height:1.4;color:var(--ink);margin:0}
${P} .ky-rs .ctl{margin-top:14px;padding-top:12px;border-top:1px solid rgba(179,38,30,.25)}
${P} .ky-rs .ctl small{display:block;font-family:var(--f-k);font-weight:500;font-size:10px;letter-spacing:.16em;color:var(--accent-2);text-transform:uppercase}
${P} .ky-rs .ctl p{margin:5px 0 0;line-height:1.35}
${P} .ky-rs .ctl.two{flex:1 1 100%;display:grid;grid-template-columns:1fr 1fr;gap:0 18px;margin-top:0}
${P} .ky-rs .ctl.two small{grid-column:1/-1}
${P} .ky-rs .ctl span{display:block;font-size:14px;color:var(--ink-2)}
${P} .ky-rs .ctl b{display:block;font-family:var(--f-k);font-weight:500;font-size:15px;letter-spacing:.06em;color:var(--red)}
/* the finale */
${P} .finale{min-height:0;display:grid;place-items:center}
${P} .fl-birds img{opacity:1;width:110px}
${P} .fl-birds .b1{left:auto;right:30px;top:60px}
${P} .fl-birds .b2{left:24px;top:110px;width:90px}
${P} .fl-birds .b3{left:44%;top:30px;width:80px}
${P} .finale .names{font-size:40px}
${P} .finale .fline{font-size:20px}
${P} .finale .fbless{font-size:42px}
`;

/** The page list of the "full invitation": one or more pages for each website section that is switched on and has content. */
export function safedPages(p: Pp, cover: ReactNode): ReactNode[] {
  const c = safedCopy[p.locale];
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
