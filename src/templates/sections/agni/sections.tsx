import type { CSSProperties, ReactNode } from "react";
import { Car, CloudSun, Hotel, Info, MapPin, MessageCircle, Phone, Plane, TrainFront } from "lucide-react";
import { cn } from "@/lib/utils";
import { photoTreatment, safeUrl, tr } from "../../engine/style";
import type { SectionKey, TravelIcon, WeddingEventData } from "../../engine/types";
import { localDigits } from "../../kankotri/traditional/numerals";
import { CalendarButton, MapEmbed } from "../dsi/culture/parts";
import { weddingMoment } from "../dsi/format";
import type { SectionProps } from "../shared";
import type { ArtName } from "./art";
import { Album, Coins, Countdown, ReplyForm, Reveal } from "./chrome";
import { dateWords } from "./dates";
import { em, fitNames, scriptOf } from "./fit";
import { albumPhotos, Fire, Frame, groundOf, hasContent, Stage, Names, neighbours, photoUrl, Pic, weddingPlace } from "./parts";
import { fill, agniCopy } from "./strings";

/** The couple in the order of the invitation: the groom first, unless the data says otherwise. */
function couple(p: SectionProps) {
  const groom = tr(p.data.groom.name, p.locale), bride = tr(p.data.bride.name, p.locale);
  const [a, b] = p.data.brideFirst ? [bride, groom] : [groom, bride];
  return { groom, bride, a, b };
}

/** Text that keeps the line breaks the family typed. */
const Lines = ({ text, className }: { text: string; className?: string }) => <p className={cn("agn-lines-kept", className)}>{text}</p>;

/** What the page needs once, brought by its first Agni section: on an Agni site music, share and toast. */
function Once({ p }: { p: SectionProps }) {
  const { a, b } = couple(p);
  return p.config.base === "agni" ? <Coins song={photoUrl(p.data.music?.url)} share={p.live ? { url: p.live.url, text: `${a} ${p.t.and} ${b}` } : null} t={p.t} /> : null;
}

/** Ground and spacing of one section; two sections on the same ground are parted by a small marigold divider. */
function Section({ p, name, id, className, children }: { p: SectionProps; name: SectionKey; id?: string; className?: string; children: ReactNode }) {
  const at = neighbours(p, name), ground = groundOf(name);
  return (
    <>
      <section id={id ?? name} className={cn("agn agn-section", `agn-${ground}`, className)} data-before={at.before} data-after={at.after}>
        {children}
        {at.after === ground && <Pic name="divider" className="agn-divider" />}
        <Reveal />
      </section>
      {at.first && <Once p={p} />}
    </>
  );
}

function Heading({ title, lede, children }: { title: string; lede?: string; children?: ReactNode }) {
  return (
    <header className="agn-heading" data-rise="">
      <h2>{title}</h2>
      {lede && <p>{lede}</p>}
      {children}
    </header>
  );
}

/** Map address of a place: the family's own link, otherwise a search for the address. */
function mapLink(name: string | null, address: string | null, url: string | null): string | null {
  const text = [name, address].filter(Boolean).join(", ");
  return safeUrl(url) ?? (text ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(text)}` : null);
}

function Directions({ href, label, className = "agn-pill" }: { href: string | null; label: string; className?: string }) {
  if (!href) return null;
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      <MapPin aria-hidden /> {label}
    </a>
  );
}

// ───────────────────────────── 1. first screen ─────────────────────────────

/** Names, date and place in the dark above the seven sparks and the lit havan kund. */
export function AgniHero(p: SectionProps) {
  const c = agniCopy(p.locale), { a, b } = couple(p), at = neighbours(p, "hero");
  const when = dateWords(p.data.date, p.locale), city = tr(p.data.city, p.locale), venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(city.toLowerCase()) ? "" : city].filter(Boolean).join(", ");
  // a short blessing of the family heads the screen; a longer one stands in the invitation only
  const blessing = p.data.blessing?.trim() ?? "", short = blessing.length <= 40 && !blessing.includes("\n") ? blessing : "";
  return (
    <>
      <section id="hero" className="agn agn-hero">
        <Stage>
          <div className="agn-words">
            <p className="agn-bless">{short || c.bless}</p>
            <p className="agn-together">{p.t.withFamilies}</p>
            <Names fit={fitNames(a, b, p.config.typography)} and={c.and} as="h1" />
            <Pic name="divider" className="agn-words-divider" eager />
            {when && <p className="agn-day">{when.full}</p>}
            {place && <p className="agn-place">{place}</p>}
          </div>
        </Stage>
        <Reveal />
      </section>
      {at.first && <Once p={p} />}
    </>
  );
}

// ───────────────────────────── 2. prayer and invitation ─────────────────────────────

/** The mango leaf toran, then the prayer, the elders and the invitation. */
export function AgniInvitation(p: SectionProps) {
  const c = agniCopy(p.locale), { a, b } = couple(p), d = p.data;
  const prayer = d.blessing?.trim() ?? "", blessed = tr(d.blessedBy, p.locale), elders = tr(d.grandparents, p.locale);
  const text = tr(d.invitation, p.locale) || (p.config.sections.some((s) => s.key === "welcome" && s.enabled) ? "" : tr(d.welcome, p.locale)) || fill(c.invite, { a, b });
  return (
    <Section p={p} name="invitation" className="agn-invitation">
      <div className="agn-toran" aria-hidden />
      <div className="agn-in agn-prayer">
        {prayer && <Lines text={prayer} className={`agn-shloka agn-shloka-${scriptOf(prayer)}`} />}
        {blessed && <Lines text={blessed} className="agn-blessed" />}
        {elders && (
          <div data-rise="">
            <p>{c.elders}</p>
            <Lines text={elders} className="agn-elders" />
          </div>
        )}
        <div data-rise="">
          <Lines text={text} />
        </div>
      </div>
    </Section>
  );
}

/** A short note of the couple, off by default. */
export function AgniWelcome(p: SectionProps) {
  const text = tr(p.data.welcome, p.locale);
  if (!text) return null;
  return (
    <Section p={p} name="welcome">
      <div className="agn-in agn-narrow agn-center">
        <Pic name="ev-kalash" className="agn-crest" sizes="88px" />
        <Heading title={p.t.welcome} />
        <div data-rise="">
          <Lines text={text} className="agn-large-text" />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 3. bride and groom ─────────────────────────────

/** Two eight sided portraits with a small flame between them: the fire is the witness. */
export function AgniCouple(p: SectionProps) {
  const c = agniCopy(p.locale);
  const person = (who: "bride" | "groom") => {
    const x = p.data[who], name = tr(x.name, p.locale), parents = tr(x.parents, p.locale), bio = tr(x.bio, p.locale), photo = photoUrl(x.photo), script = scriptOf(name);
    const first = Array.from(new Intl.Segmenter(p.locale).segment(name.trim()), (s) => s.segment)[0] ?? "";
    return (
      <figure className="agn-person" data-rise="">
        <Frame photo={photo} alt={name} treatment={photoTreatment(p.data, photo, "original")} letter={{ text: first, script }} />
        <figcaption>
          <h3 className="agn-name" data-script={script} style={{ "--fit": Math.max(1, ...name.split(/\s+/).map(em)).toFixed(2) } as CSSProperties}>{name}</h3>
          {parents && (
            <>
              <p className="agn-relation">{who === "bride" ? p.t.daughterOf : p.t.sonOf}</p>
              <Lines text={parents} className="agn-parents" />
            </>
          )}
        </figcaption>
        {bio && <Lines text={bio} className="agn-bio" />}
      </figure>
    );
  };
  const order = p.data.brideFirst ? (["bride", "groom"] as const) : (["groom", "bride"] as const);
  return (
    <Section p={p} name="couple">
      <div className="agn-in">
        <Heading title={c.couple} />
        <div className="agn-couple">
          {person(order[0])}
          <span className="agn-and" aria-hidden><Pic name="wick" /></span>
          {person(order[1])}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 4. date and countdown ─────────────────────────────

/** The date as three engraved columns, the time left as one line of numbers. No cards. */
export function AgniDate(p: SectionProps) {
  const target = weddingMoment(p.data);
  if (!target) return null;
  const c = agniCopy(p.locale), { a, b } = couple(p);
  const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt), timed = !!ceremony;
  const when = dateWords(timed ? target : p.data.date, p.locale);
  if (!when) return null;
  const place = weddingPlace(p.data), title = fill(c.weddingOf, { a, b });
  return (
    <Section p={p} name="countdown">
      <div className="agn-in agn-narrow agn-center">
        <Heading title={p.t.saveTheDate} lede={when.time ? fill(c.begins, { time: when.time }) : undefined} />
        <div className="agn-date" data-rise="">
          <p className="sr-only">{when.full}</p>
          <p aria-hidden>{when.weekday}</p>
          <b aria-hidden>{when.day}</b>
          <p aria-hidden>{when.month} {when.year}</p>
        </div>
        <Countdown target={target} labels={c.units} married={p.t.married} locale={p.locale} />
        <div className="agn-calendar">
          <CalendarButton label={c.calendar} ready={c.calendarDone} title={title} start={timed ? target : `${p.data.date}T09:00:00+05:30`} end={ceremony?.endsAt} location={[place?.name, place?.address].filter(Boolean).join(", ")} description={p.live?.url ?? title} />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 5. celebrations ─────────────────────────────

const PICTURE: Record<string, ArtName> = { haldi: "ev-haldi", mehndi: "ev-mehndi", garba: "ev-sangeet", sangeet: "ev-sangeet", ceremony: "ev-mandap", reception: "ev-varmala" };
/** Events the family named themselves get the picture their name asks for, otherwise a diya. */
const BY_NAME: [RegExp, ArtName][] = [
  [/haldi|pithi|turmeric|પીઠી|हल्दी|पीठी/i, "ev-haldi"],
  [/me[hn]+[ea]*n?di|henna|મહેંદી|મેંદી|मेहंदी|मेंहदी/i, "ev-mehndi"],
  [/garba|dandiya|raas|sangeet|music|dance|cocktail|ગરબા|રાસ|સંગીત|गरबा|डांडिया|संगीत/i, "ev-sangeet"],
  [/baraat|\bjaan\b|dhol|varghodo|જાન|વરઘોડો|बारात/i, "ev-dhol"],
  [/mameru|matli|muhurat|kumbh|puja|pooja|મામેરું|માટલી|મુહૂર્ત|પૂજા|मुहूर्त|पूजा/i, "ev-kalash"],
  [/wedding|vivah|lagna?|phera|hasta|લગ્ન|વિવાહ|ફેરા|विवाह|फेरे|शादी/i, "ev-mandap"],
  [/reception|engagement|sagai|ring|varmala|jaimala|સગાઈ|રિસેપ્શન|सगाई|रिसेप्शन/i, "ev-varmala"],
];
const pictureOf = (e: WeddingEventData): ArtName => PICTURE[e.kind] ?? BY_NAME.find(([re]) => re.test(`${e.name.en ?? ""} ${e.name.gu ?? ""} ${e.name.hi ?? ""}`))?.[1] ?? "ev-diya";

/** Events of the same Indian day stand under one large date, in the order the family gave. */
export function byDay(events: WeddingEventData[]): { day: string | null; events: WeddingEventData[] }[] {
  const out: { day: string | null; events: WeddingEventData[] }[] = [];
  for (const e of events) {
    const day = dateWords(e.startsAt, "en")?.date ?? null;
    const last = out.at(-1);
    if (last && last.day === day) last.events.push(e);
    else out.push({ day, events: [e] });
  }
  return out;
}

/** A day book: the date on the left, the day's celebrations as ruled rows beside it. */
export function AgniCelebrations(p: SectionProps) {
  if (!hasContent("timeline", p.data)) return null;
  const c = agniCopy(p.locale);
  const row = (e: WeddingEventData) => {
    const when = dateWords(e.startsAt, p.locale), photo = photoUrl(e.image), where = [e.venue, e.address].filter(Boolean).join(", ");
    const tagline = tr(e.tagline, p.locale), note = tr(e.description, p.locale), brief = note.length <= 90, program = e.program ?? [];
    return (
      <li key={e.id} className="agn-event" data-rise="">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- the family's own photo
          <img src={photo} alt="" className="agn-event-art agn-event-photo" loading="lazy" decoding="async" data-treatment={photoTreatment(p.data, photo, "original")} />
        ) : (
          <Pic name={pictureOf(e)} className="agn-event-art" sizes="72px" />
        )}
        <div className="agn-event-words">
        {when?.time && <p className="agn-when">{when.time}</p>}
        <h3>{tr(e.name, p.locale)}</h3>
        {where && <p>{where}</p>}
        {e.dressCode?.trim() && <p className="agn-aside">{fill(c.dress, { x: e.dressCode.trim() })}</p>}
        {tagline && <p className="agn-aside">{tagline}</p>}
        {note && brief && <p className="agn-aside">{note}</p>}
        <Directions href={mapLink(e.venue, e.address, e.mapsUrl)} label={c.directions} />
        {((note && !brief) || program.length > 0) && (
          <details className="agn-more">
            <summary>{c.more}</summary>
            {note && !brief && <Lines text={note} />}
            {program.length > 0 && (
              <dl>
                {program.map((x, k) => (
                  <div key={k}>
                    <dt>{localDigits(x.time, p.locale)}</dt>
                    <dd>{tr(x.title, p.locale)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </details>
        )}
        </div>
      </li>
    );
  };
  return (
    <Section p={p} name="timeline">
      <div className="agn-in">
        <Heading title={c.events} lede={p.data.events.length > 1 ? c.eventsLede : undefined} />
        <ol className="agn-days">
          {byDay(p.data.events).map((group, i) => {
            const when = dateWords(group.events[0].startsAt, p.locale);
            return (
              <li key={i} className="agn-daygroup">
                <p className="agn-daymark" data-rise="">
                  {when ? (
                    <>
                      <b>{when.day}</b> <span>{when.monthShort}</span> <span>{when.weekday}</span>
                    </>
                  ) : (
                    <Pic name="wick" />
                  )}
                </p>
                <ol className="agn-events">{group.events.map(row)}</ol>
              </li>
            );
          })}
        </ol>
      </div>
    </Section>
  );
}

// ───────────────────────────── 6. rituals ─────────────────────────────

/**
 * The spine of the page: one line of fire running down, a numbered flame for each vow, the words in the open beside it.
 * With exactly seven entries they are the seven vows of the Saptapadi; otherwise the list takes the usual rituals heading.
 */
export function AgniRituals(p: SectionProps) {
  const list = p.data.rituals ?? [];
  if (!list.length) return null;
  const c = agniCopy(p.locale), seven = list.length === 7;
  const item = (r: (typeof list)[number], i: number) => {
    const title = tr(r.title, p.locale), native = r.native?.trim() ?? "", n = localDigits(String(i + 1), p.locale);
    return (
      <li key={i} data-rise="">
        <span className="agn-node" data-flicker aria-hidden>
          <Pic name="wick" className="agn-wick" />
          <b>{n}</b>
        </span>
        <div className="agn-vow">
          {seven && <p className="agn-vow-no">{fill(c.vow, { n })}</p>}
          <h3>{title}</h3>
          {native && native !== title && <p className="agn-native" data-script={scriptOf(native)}>{native}</p>}
          <Lines text={tr(r.text, p.locale)} />
        </div>
      </li>
    );
  };
  return (
    <Section p={p} name="rituals">
      <div className="agn-in">
        <Heading title={seven ? c.vows : p.t.ritualsTitle} lede={seven ? c.vowsLede : p.t.ritualsLede} />
        <ol className="agn-spine">{list.slice(0, 7).map(item)}</ol>
        {list.length > 7 && (
          <details className="agn-all">
            <summary className="agn-pill">{c.showAll}</summary>
            <ol className="agn-spine" start={8}>{list.slice(7).map((r, i) => item(r, i + 7))}</ol>
          </details>
        )}
        <span className="agn-spine-end" aria-hidden><Fire /></span>
      </div>
    </Section>
  );
}

// ───────────────────────────── 7. story ─────────────────────────────

/** Milestones along a brass thread, each marked by a point of light. A single text stands beside a large frame. */
export function AgniStory(p: SectionProps) {
  if (!hasContent("story", p.data)) return null;
  const steps = p.data.storyMilestones ?? [], text = tr(p.data.story, p.locale);
  const photo = photoUrl(p.data.storyPhoto) ?? albumPhotos(p.data)[0]?.url ?? null;
  const show = (u: string) => photoTreatment(p.data, u, "original");
  return (
    <Section p={p} name="story">
      <div className="agn-in">
        <Heading title={p.t.ourStory} lede={steps.length && text ? text : undefined} />
        {steps.length ? (
          <ol className="agn-line">
            {steps.map((s, i) => {
              const photos = s.photos.map(photoUrl).filter((u): u is string => !!u).slice(0, 2), label = tr(s.label, p.locale), title = tr(s.title, p.locale);
              return (
                <li key={i} data-rise="">
                  <i className="agn-point" aria-hidden />
                  <div>
                    {label && <p className="agn-when">{localDigits(label, p.locale)}</p>}
                    {title && <h3>{title}</h3>}
                    <Lines text={tr(s.text, p.locale)} />
                    {photos.length > 0 && <div className="agn-step-photos">{photos.map((u) => <Frame key={u} className="agn-frame-small" photo={u} alt={title} treatment={show(u)} />)}</div>}
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className={photo ? "agn-tale" : "agn-narrow agn-center"} data-rise="">
            {photo && <Frame className="agn-frame-large" photo={photo} treatment={show(photo)} />}
            <Lines text={text} className="agn-large-text" />
          </div>
        )}
      </div>
    </Section>
  );
}

// ───────────────────────────── 8. gallery ─────────────────────────────

export function AgniGallery(p: SectionProps) {
  const photos = albumPhotos(p.data);
  if (!photos.length) return null;
  const c = agniCopy(p.locale);
  return (
    <Section p={p} name="gallery">
      <div className="agn-in">
        <Heading title={c.gallery} lede={c.galleryLede} />
        <Album photos={photos.map((x) => ({ ...x, treatment: photoTreatment(p.data, x.url, "original") }))} t={p.t} />
      </div>
    </Section>
  );
}

// ───────────────────────────── 9. venue ─────────────────────────────

export function AgniVenue(p: SectionProps) {
  const place = weddingPlace(p.data);
  if (!place) return null;
  const c = agniCopy(p.locale), name = place.name ?? tr(p.data.city, p.locale), when = dateWords(weddingMoment(p.data), p.locale);
  return (
    <Section p={p} name="venue">
      <div className="agn-in agn-venue">
        <div>
          <Heading title={p.t.venue} />
          <div data-rise="">
            <h3>{name || place.address}</h3>
            {name && place.address && <Lines text={place.address} />}
            {when && <p className="agn-when">{when.full}</p>}
            <Directions href={mapLink(place.name, place.address, place.mapsUrl)} label={p.t.directions} className="agn-btn" />
          </div>
        </div>
        <div className="agn-map-arch" data-rise="">
          <MapEmbed query={[place.name, place.address].filter(Boolean).join(", ")} button={c.map} title={`${p.t.venue}: ${name || place.address}`} className="agn-map" />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 10. travel ─────────────────────────────

const ICONS: Record<TravelIcon, typeof Plane> = { plane: Plane, train: TrainFront, car: Car, hotel: Hotel, weather: CloudSun, info: Info };

export function AgniTravel(p: SectionProps) {
  const list = p.data.travel ?? [];
  if (!list.length) return null;
  return (
    <Section p={p} name="travel">
      <div className="agn-in">
        <Heading title={p.t.travelTitle} lede={p.t.travelLede} />
        <ul className="agn-cards">
          {list.map((x, i) => {
            const Icon = ICONS[x.icon] ?? Info;
            return (
              <li key={i} data-rise="">
                <span className="agn-bead" aria-hidden><Icon /></span>
                <div>
                  <h3>{tr(x.title, p.locale)}</h3>
                  <Lines text={tr(x.text, p.locale)} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}

// ───────────────────────────── 11. what to wear ─────────────────────────────

/** Each colour is a round inlay ringed in gold. */
export function AgniDress(p: SectionProps) {
  const list = p.data.events.filter((e) => e.dressCode?.trim() || e.colors?.length);
  if (!list.length) return null;
  return (
    <Section p={p} name="dresscode">
      <div className="agn-in">
        <Heading title={p.t.dressTitle} lede={agniCopy(p.locale).dressLede} />
        <ul className="agn-dress">
          {list.map((e) => (
            <li key={e.id} data-rise="">
              <h3>{tr(e.name, p.locale)}</h3>
              {e.dressCode?.trim() && <p>{e.dressCode.trim()}</p>}
              {!!e.colors?.length && (
                <ul className="agn-colours">
                  {e.colors.map((x, i) => (
                    <li key={i}>
                      <span className="agn-inlay" style={{ "--stone": x.hex } as CSSProperties} aria-hidden />
                      {x.name}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

// ───────────────────────────── 12. family ─────────────────────────────

export function AgniFamily(p: SectionProps) {
  const groups = p.data.families.filter((f) => f.members.length > 0);
  if (!groups.length) return null;
  return (
    <Section p={p} name="family">
      <div className="agn-in">
        <Heading title={p.t.family} />
        <div className="agn-families" data-count={groups.length}>
          {groups.map((f, i) => {
            const title = tr(f.title, p.locale), photo = photoUrl(f.photo);
            return (
              <div key={i} data-rise="">
                {photo && <Frame className="agn-frame-large" photo={photo} alt={title} treatment={photoTreatment(p.data, photo, "original")} />}
                {title && <h3>{title}</h3>}
                <Pic name="divider" className="agn-rule" />
                <ul>
                  {f.members.map((m, k) => (
                    <li key={k}>{m}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 13. reply form ─────────────────────────────

export function AgniReply(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const c = agniCopy(p.locale), by = dateWords(p.data.rsvp.deadline, p.locale);
  return (
    <Section p={p} name="rsvp" className="agn-reply">
      <div className="agn-in agn-narrow">
        <Pic name="ev-diya" className="agn-crest" sizes="96px" />
        <Heading title={c.rsvp} lede={by ? fill(c.rsvpBy, { date: by.date }) : undefined} />
        <ReplyForm slug={p.live?.slug ?? null} events={p.data.events.map((e) => ({ id: e.id, name: tr(e.short, p.locale) || tr(e.name, p.locale) }))} deadline={p.data.rsvp.deadline} locale={p.locale} c={c} t={p.t} />
      </div>
    </Section>
  );
}

// ───────────────────────────── 14. contact ─────────────────────────────

export function AgniContact(p: SectionProps) {
  if (!p.data.contacts.length) return null;
  return (
    <Section p={p} name="contact">
      <div className="agn-in">
        <Heading title={p.t.contact} />
        <ul className="agn-contacts" data-count={p.data.contacts.length}>
          {p.data.contacts.map((x, i) => {
            const role = tr(x.role, p.locale), digits = x.phone.replace(/[^\d+]/g, "");
            return (
              <li key={i} data-rise="">
                <span className="agn-bead" aria-hidden><Phone /></span>
                <h3>{x.name}</h3>
                {role && <p>{role}</p>}
                <p className="agn-contact-links">
                  <a className="agn-pill" href={`tel:${digits}`} aria-label={`${p.t.call}: ${x.name}`}><Phone aria-hidden /> {p.t.call}</a>
                  <a className="agn-pill" href={`https://wa.me/${digits.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" aria-label={`${p.t.whatsapp}: ${x.name}`}><MessageCircle aria-hidden /> {p.t.whatsapp}</a>
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}

// ───────────────────────────── 15. closing ─────────────────────────────

/** The closing words and names in the dark, the fire still burning below. */
export function AgniClosing(p: SectionProps) {
  const c = agniCopy(p.locale), { a, b } = couple(p), line = tr(p.data.closing, p.locale) || c.closing, tag = p.data.hashtag?.trim();
  return (
    <Section p={p} name="footer" className="agn-closing">
      <div className="agn-in agn-narrow agn-center" data-rise="">
        <Lines text={line} className="agn-closing-line" />
        <Names fit={fitNames(a, b, p.config.typography)} and={c.and} />
        {tag && <p className="agn-tag">{tag}</p>}
      </div>
      <div className="agn-shore" aria-hidden>
        <Fire />
      </div>
      <p className="agn-made">{p.t.madeWith}</p>
    </Section>
  );
}
