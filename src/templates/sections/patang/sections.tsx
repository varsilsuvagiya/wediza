import type { CSSProperties, ReactNode } from "react";
import { Car, CloudSun, Hotel, Info, MapPin, MessageCircle, Phone, Plane, TrainFront } from "lucide-react";
import { cn } from "@/lib/utils";
import { photoTreatment, safeUrl, tr } from "../../engine/style";
import type { SectionKey, TravelIcon, WeddingEventData } from "../../engine/types";
import { localDigits } from "../../kankotri/traditional/numerals";
import { CalendarButton, MapEmbed } from "../dsi/culture/parts";
import { weddingMoment } from "../dsi/format";
import type { SectionProps } from "../shared";
import { Album, Coins, Countdown, ReplyForm, Reveal } from "./chrome";
import { dateWords } from "./dates";
import { em, fitNames, scriptOf } from "./fit";
import { albumPhotos, groundOf, hasContent, KitePhoto, Names, neighbours, photoUrl, Pic, Print, Stage, weddingPlace } from "./parts";
import { fill, patangCopy } from "./strings";

/** The couple in the order of the invitation: the groom first, unless the data says otherwise. */
function couple(p: SectionProps) {
  const groom = tr(p.data.groom.name, p.locale), bride = tr(p.data.bride.name, p.locale);
  const [a, b] = p.data.brideFirst ? [bride, groom] : [groom, bride];
  return { groom, bride, a, b };
}

/** Text that keeps the line breaks the family typed. */
const Lines = ({ text, className }: { text: string; className?: string }) => <p className={cn("ptg-lines-kept", className)}>{text}</p>;

/** What the page needs once, brought by its first Patang section: on a Patang site music, share and toast. */
function Once({ p }: { p: SectionProps }) {
  const { a, b } = couple(p);
  return p.config.base === "patang" ? <Coins song={photoUrl(p.data.music?.url)} share={p.live ? { url: p.live.url, text: `${a} ${p.t.and} ${b}` } : null} t={p.t} /> : null;
}

/** Ground and spacing of one section; two sections on the same ground are parted by a length of kite tail. */
function Section({ p, name, id, className, children }: { p: SectionProps; name: SectionKey; id?: string; className?: string; children: ReactNode }) {
  const at = neighbours(p, name), ground = groundOf(name);
  return (
    <>
      <section id={id ?? name} className={cn("ptg ptg-section", `ptg-${ground}`, className)} data-before={at.before} data-after={at.after}>
        {children}
        {at.after === ground && <span className="ptg-divider" aria-hidden><Pic name="bow-red" /><Pic name="bow-teal" /><Pic name="bow-red" /></span>}
        <Reveal />
      </section>
      {at.first && <Once p={p} />}
    </>
  );
}

function Heading({ title, lede, children }: { title: string; lede?: string; children?: ReactNode }) {
  return (
    <header className="ptg-heading" data-rise="">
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

function Directions({ href, label, className = "ptg-pill" }: { href: string | null; label: string; className?: string }) {
  if (!href) return null;
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      <MapPin aria-hidden /> {label}
    </a>
  );
}

// ───────────────────────────── 1. first screen ─────────────────────────────

/** Names, date and place in the sky, carried by two kites above the rooftops. */
export function PatangHero(p: SectionProps) {
  const c = patangCopy(p.locale), { a, b } = couple(p), at = neighbours(p, "hero");
  const when = dateWords(p.data.date, p.locale), city = tr(p.data.city, p.locale), venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(city.toLowerCase()) ? "" : city].filter(Boolean).join(", ");
  // a short blessing of the family heads the names; a longer one stands in the invitation only
  const blessing = p.data.blessing?.trim() ?? "", short = blessing.length <= 40 && !blessing.includes("\n") ? blessing : "";
  return (
    <>
      <section id="hero" className="ptg ptg-hero">
        <Stage
          marks={[a, b]}
          words={
            <>
              <p className="ptg-bless">{short || c.bless}</p>
              <Names fit={fitNames(a, b, p.config.typography)} and={c.and} as="h1" />
              {when && <p className="ptg-day">{when.full}</p>}
              {place && <p className="ptg-place">{place}</p>}
            </>
          }
        />
        <Reveal />
      </section>
      {at.first && <Once p={p} />}
    </>
  );
}

// ───────────────────────────── 2. prayer and invitation ─────────────────────────────

/** A string of little kites, then the prayer, the elders and the invitation. */
export function PatangInvitation(p: SectionProps) {
  const c = patangCopy(p.locale), { a, b } = couple(p), d = p.data;
  const prayer = d.blessing?.trim() ?? "", blessed = tr(d.blessedBy, p.locale), elders = tr(d.grandparents, p.locale);
  const text = tr(d.invitation, p.locale) || (p.config.sections.some((s) => s.key === "welcome" && s.enabled) ? "" : tr(d.welcome, p.locale)) || fill(c.invite, { a, b });
  return (
    <Section p={p} name="invitation" className="ptg-invitation">
      <div className="ptg-bunting" aria-hidden />
      <div className="ptg-in ptg-prayer">
        {prayer && <Lines text={prayer} className={`ptg-shloka ptg-shloka-${scriptOf(prayer)}`} />}
        {blessed && <Lines text={blessed} className="ptg-blessed" />}
        {elders && (
          <div data-rise="">
            <p>{c.elders}</p>
            <Lines text={elders} className="ptg-elders" />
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
export function PatangWelcome(p: SectionProps) {
  const text = tr(p.data.welcome, p.locale);
  if (!text) return null;
  return (
    <Section p={p} name="welcome">
      <div className="ptg-in ptg-narrow ptg-center">
        <Pic name="firki" className="ptg-crest" />
        <Heading title={p.t.welcome} />
        <div data-rise="">
          <Lines text={text} className="ptg-large-text" />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 3. bride and groom ─────────────────────────────

/** Two portraits, each carried in the window of a large kite. */
export function PatangCouple(p: SectionProps) {
  const c = patangCopy(p.locale);
  const person = (who: "bride" | "groom") => {
    const x = p.data[who], name = tr(x.name, p.locale), parents = tr(x.parents, p.locale), bio = tr(x.bio, p.locale), photo = photoUrl(x.photo), script = scriptOf(name);
    const first = Array.from(new Intl.Segmenter(p.locale).segment(name.trim()), (s) => s.segment)[0] ?? "";
    return (
      <figure className="ptg-person" data-rise="">
        <KitePhoto photo={photo} alt={name} treatment={photoTreatment(p.data, photo, "original")} letter={{ text: first, script }} sizes="300px" />
        <figcaption>
          <h3 className="ptg-name" data-script={script} style={{ "--fit": Math.max(1, ...name.split(/\s+/).map(em)).toFixed(2) } as CSSProperties}>{name}</h3>
          {parents && (
            <>
              <p className="ptg-relation">{who === "bride" ? p.t.daughterOf : p.t.sonOf}</p>
              <Lines text={parents} className="ptg-parents" />
            </>
          )}
        </figcaption>
        {bio && <Lines text={bio} className="ptg-bio" />}
      </figure>
    );
  };
  const order = p.data.brideFirst ? (["bride", "groom"] as const) : (["groom", "bride"] as const);
  return (
    <Section p={p} name="couple">
      <div className="ptg-in">
        <Heading title={c.couple} />
        <div className="ptg-couple">
          {person(order[0])}
          <span className="ptg-and" data-script={scriptOf(c.and)} aria-hidden>{c.and}</span>
          {person(order[1])}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 4. date and countdown ─────────────────────────────

/** The date written on the evening sky, the time left as four small diamonds that make one kite. */
export function PatangDate(p: SectionProps) {
  const target = weddingMoment(p.data);
  if (!target) return null;
  const c = patangCopy(p.locale), { a, b } = couple(p);
  const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt), timed = !!ceremony;
  const when = dateWords(timed ? target : p.data.date, p.locale);
  if (!when) return null;
  const place = weddingPlace(p.data), title = fill(c.weddingOf, { a, b });
  return (
    <Section p={p} name="countdown">
      <div className="ptg-in ptg-narrow ptg-center">
        <Heading title={p.t.saveTheDate} lede={when.time ? fill(c.begins, { time: when.time }) : undefined} />
        <div className="ptg-date" data-rise="">
          <p className="sr-only">{when.full}</p>
          <p aria-hidden>{when.weekday}</p>
          <b aria-hidden>{when.day}</b>
          <p aria-hidden>{when.month} {when.year}</p>
        </div>
        <Countdown target={target} labels={c.units} married={p.t.married} locale={p.locale} />
        <div className="ptg-calendar">
          <CalendarButton label={c.calendar} ready={c.calendarDone} title={title} start={timed ? target : `${p.data.date}T09:00:00+05:30`} end={ceremony?.endsAt} location={[place?.name, place?.address].filter(Boolean).join(", ")} description={p.live?.url ?? title} />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 5. celebrations ─────────────────────────────

const KITES = ["kite-red", "kite-yellow", "kite-teal", "kite-pink", "kite-green", "kite-violet"] as const;

/**
 * One kite string runs down the page. Every celebration is a kite tied to it, its day written on the round paper in the middle,
 * its words on the open sky below. The string ends on the spool.
 */
export function PatangCelebrations(p: SectionProps) {
  if (!hasContent("timeline", p.data)) return null;
  const c = patangCopy(p.locale);
  const tie = (e: WeddingEventData, i: number) => {
    const when = dateWords(e.startsAt, p.locale), photo = photoUrl(e.image), where = [e.venue, e.address].filter(Boolean).join(", "), name = tr(e.name, p.locale);
    const tagline = tr(e.tagline, p.locale), note = tr(e.description, p.locale), brief = note.length <= 90, program = e.program ?? [];
    const first = Array.from(new Intl.Segmenter(p.locale).segment(name.trim()), (s) => s.segment)[0] ?? "";
    return (
      <li key={e.id} className="ptg-tie" data-rise="">
        <div className="ptg-kite" aria-hidden>
          <Pic name={KITES[i % KITES.length]} sizes="(max-width: 699px) 148px, 180px" />
          <span className="ptg-stamp" data-script={scriptOf(when?.monthShort ?? first)}>
            {when ? (
              <>
                <b>{when.day}</b>
                <span>{when.monthShort}</span>
              </>
            ) : (
              <b>{first}</b>
            )}
          </span>
        </div>
        <div className="ptg-news">
          <h3>{name}</h3>
          {when && <p className="ptg-when">{[when.short, when.time].filter(Boolean).join(", ")}</p>}
          {where && <p>{where}</p>}
          {e.dressCode?.trim() && <p className="ptg-aside">{fill(c.dress, { x: e.dressCode.trim() })}</p>}
          {tagline && <p className="ptg-aside">{tagline}</p>}
          {note && brief && <p className="ptg-aside">{note}</p>}
          {photo && <Print photo={photo} treatment={photoTreatment(p.data, photo, "original")} />}
          <Directions href={mapLink(e.venue, e.address, e.mapsUrl)} label={c.directions} />
          {((note && !brief) || program.length > 0) && (
            <details className="ptg-more">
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
      <div className="ptg-in">
        <Heading title={c.events} lede={p.data.events.length > 1 ? c.eventsLede : undefined} />
        <ol className="ptg-flight">{p.data.events.map(tie)}</ol>
        <Pic name="firki" className="ptg-spool" />
      </div>
    </Section>
  );
}

// ───────────────────────────── 6. rituals ─────────────────────────────

/** The ceremonies in order down a kite's tail: a paper bow for each, no boxes. */
export function PatangRituals(p: SectionProps) {
  const list = p.data.rituals ?? [];
  if (!list.length) return null;
  const c = patangCopy(p.locale);
  const item = (r: (typeof list)[number], i: number) => {
    const title = tr(r.title, p.locale), native = r.native?.trim() ?? "";
    return (
      <li key={i} data-rise="">
        <span className="ptg-knot" aria-hidden>
          <Pic name={i % 2 ? "bow-teal" : "bow-red"} />
          <b>{localDigits(String(i + 1), p.locale)}</b>
        </span>
        <div>
          <h3>{title}</h3>
          {native && native !== title && <p className="ptg-native" data-script={scriptOf(native)}>{native}</p>}
          <Lines text={tr(r.text, p.locale)} />
        </div>
      </li>
    );
  };
  return (
    <Section p={p} name="rituals">
      <div className="ptg-in">
        <Heading title={p.t.ritualsTitle} lede={p.t.ritualsLede} />
        <ol className="ptg-tail">{list.slice(0, 8).map(item)}</ol>
        {list.length > 8 && (
          <details className="ptg-all">
            <summary className="ptg-pill">{c.showAll}</summary>
            <ol className="ptg-tail" start={9}>{list.slice(8).map((r, i) => item(r, i + 8))}</ol>
          </details>
        )}
      </div>
    </Section>
  );
}

// ───────────────────────────── 7. story ─────────────────────────────

/** Milestones along a string, each marked by a little diamond of kite paper. A single text stands beside a photograph. */
export function PatangStory(p: SectionProps) {
  if (!hasContent("story", p.data)) return null;
  const steps = p.data.storyMilestones ?? [], text = tr(p.data.story, p.locale);
  const photo = photoUrl(p.data.storyPhoto) ?? albumPhotos(p.data)[0]?.url ?? null;
  const show = (u: string) => photoTreatment(p.data, u, "original");
  return (
    <Section p={p} name="story">
      <div className="ptg-in">
        <Heading title={p.t.ourStory} lede={steps.length && text ? text : undefined} />
        {steps.length ? (
          <ol className="ptg-line">
            {steps.map((s, i) => {
              const photos = s.photos.map(photoUrl).filter((u): u is string => !!u).slice(0, 2), label = tr(s.label, p.locale), title = tr(s.title, p.locale);
              return (
                <li key={i} data-rise="">
                  <i className="ptg-point" aria-hidden />
                  <div>
                    {label && <p className="ptg-when">{localDigits(label, p.locale)}</p>}
                    {title && <h3>{title}</h3>}
                    <Lines text={tr(s.text, p.locale)} />
                    {photos.length > 0 && <div className="ptg-step-photos">{photos.map((u) => <Print key={u} photo={u} alt={title} treatment={show(u)} />)}</div>}
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className={photo ? "ptg-tale" : "ptg-narrow ptg-center"} data-rise="">
            {photo && <Print photo={photo} treatment={show(photo)} />}
            <Lines text={text} className="ptg-large-text" />
          </div>
        )}
      </div>
    </Section>
  );
}

// ───────────────────────────── 8. gallery ─────────────────────────────

export function PatangGallery(p: SectionProps) {
  const photos = albumPhotos(p.data);
  if (!photos.length) return null;
  const c = patangCopy(p.locale);
  return (
    <Section p={p} name="gallery">
      <div className="ptg-in">
        <Heading title={c.gallery} lede={c.galleryLede} />
        <Album photos={photos.map((x) => ({ ...x, treatment: photoTreatment(p.data, x.url, "original") }))} t={p.t} />
      </div>
    </Section>
  );
}

// ───────────────────────────── 9. venue ─────────────────────────────

export function PatangVenue(p: SectionProps) {
  const place = weddingPlace(p.data);
  if (!place) return null;
  const c = patangCopy(p.locale), name = place.name ?? tr(p.data.city, p.locale), when = dateWords(weddingMoment(p.data), p.locale);
  return (
    <Section p={p} name="venue">
      <div className="ptg-in ptg-venue">
        <div>
          <Heading title={p.t.venue} />
          <div data-rise="">
            <h3>{name || place.address}</h3>
            {name && place.address && <Lines text={place.address} />}
            {when && <p className="ptg-when">{when.full}</p>}
            <Directions href={mapLink(place.name, place.address, place.mapsUrl)} label={p.t.directions} className="ptg-btn" />
          </div>
        </div>
        <div className="ptg-map-frame" data-rise="">
          <MapEmbed query={[place.name, place.address].filter(Boolean).join(", ")} button={c.map} title={`${p.t.venue}: ${name || place.address}`} className="ptg-map" />
        </div>
      </div>
      <div className="ptg-lane" aria-hidden />
    </Section>
  );
}

// ───────────────────────────── 10. travel ─────────────────────────────

const ICONS: Record<TravelIcon, typeof Plane> = { plane: Plane, train: TrainFront, car: Car, hotel: Hotel, weather: CloudSun, info: Info };

export function PatangTravel(p: SectionProps) {
  const list = p.data.travel ?? [];
  if (!list.length) return null;
  return (
    <Section p={p} name="travel">
      <div className="ptg-in ptg-narrow">
        <Heading title={p.t.travelTitle} lede={p.t.travelLede} />
        <ul className="ptg-ways">
          {list.map((x, i) => {
            const Icon = ICONS[x.icon] ?? Info;
            return (
              <li key={i} data-rise="">
                <span className="ptg-diamond" aria-hidden><Icon /></span>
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

/** Each colour is a small paper kite. */
export function PatangDress(p: SectionProps) {
  const list = p.data.events.filter((e) => e.dressCode?.trim() || e.colors?.length);
  if (!list.length) return null;
  return (
    <Section p={p} name="dresscode">
      <div className="ptg-in ptg-narrow">
        <Heading title={p.t.dressTitle} lede={patangCopy(p.locale).dressLede} />
        <ul className="ptg-dress">
          {list.map((e) => (
            <li key={e.id} data-rise="">
              <h3>{tr(e.name, p.locale)}</h3>
              {e.dressCode?.trim() && <p>{e.dressCode.trim()}</p>}
              {!!e.colors?.length && (
                <ul className="ptg-colours">
                  {e.colors.map((x, i) => (
                    <li key={i}>
                      <span className="ptg-swatch" style={{ "--paper": x.hex } as CSSProperties} aria-hidden />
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

export function PatangFamily(p: SectionProps) {
  const groups = p.data.families.filter((f) => f.members.length > 0);
  if (!groups.length) return null;
  return (
    <Section p={p} name="family">
      <div className="ptg-in">
        <Heading title={p.t.family} />
        <div className="ptg-families" data-count={groups.length}>
          {groups.map((f, i) => {
            const title = tr(f.title, p.locale), photo = photoUrl(f.photo);
            return (
              <div key={i} data-rise="">
                {photo && <Print photo={photo} alt={title} treatment={photoTreatment(p.data, photo, "original")} />}
                {title && <h3>{title}</h3>}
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

export function PatangReply(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const c = patangCopy(p.locale), by = dateWords(p.data.rsvp.deadline, p.locale);
  return (
    <Section p={p} name="rsvp" className="ptg-reply">
      <div className="ptg-in ptg-narrow">
        <Pic name="lantern" className="ptg-crest ptg-crest-lantern" />
        <Heading title={c.rsvp} lede={by ? fill(c.rsvpBy, { date: by.date }) : undefined} />
        <ReplyForm slug={p.live?.slug ?? null} events={p.data.events.map((e) => ({ id: e.id, name: tr(e.short, p.locale) || tr(e.name, p.locale) }))} deadline={p.data.rsvp.deadline} locale={p.locale} c={c} t={p.t} />
      </div>
    </Section>
  );
}

// ───────────────────────────── 14. contact ─────────────────────────────

export function PatangContact(p: SectionProps) {
  if (!p.data.contacts.length) return null;
  return (
    <Section p={p} name="contact">
      <div className="ptg-in ptg-narrow">
        <Heading title={p.t.contact} />
        <ul className="ptg-contacts" data-count={p.data.contacts.length}>
          {p.data.contacts.map((x, i) => {
            const role = tr(x.role, p.locale), digits = x.phone.replace(/[^\d+]/g, "");
            return (
              <li key={i} data-rise="">
                <div>
                  <h3>{x.name}</h3>
                  {role && <p>{role}</p>}
                </div>
                <p className="ptg-contact-links">
                  <a className="ptg-pill" href={`tel:${digits}`} aria-label={`${p.t.call}: ${x.name}`}><Phone aria-hidden /> {p.t.call}</a>
                  <a className="ptg-pill" href={`https://wa.me/${digits.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" aria-label={`${p.t.whatsapp}: ${x.name}`}><MessageCircle aria-hidden /> {p.t.whatsapp}</a>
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

/** Evening of Uttarayan: lanterns rise over the dark rooftops around the closing words and names. */
export function PatangClosing(p: SectionProps) {
  const c = patangCopy(p.locale), { a, b } = couple(p), line = tr(p.data.closing, p.locale) || c.closing, tag = p.data.hashtag?.trim();
  return (
    <Section p={p} name="footer" className="ptg-closing">
      <div className="ptg-lanterns" aria-hidden>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Pic key={i} name="lantern" />
        ))}
      </div>
      <div className="ptg-in ptg-narrow ptg-center" data-rise="">
        <Lines text={line} className="ptg-closing-line" />
        <Names fit={fitNames(a, b, p.config.typography)} and={c.and} />
        {tag && <p className="ptg-tag">{tag}</p>}
      </div>
      <div className="ptg-dusk-roofs" aria-hidden />
      <p className="ptg-made">{p.t.madeWith}</p>
    </Section>
  );
}
