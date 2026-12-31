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
import { Glyph, glyphOf, Phase } from "./glyphs";
import { albumPhotos, groundOf, hasContent, Names, neighbours, photoUrl, Pic, Stage, weddingPlace, Wreath } from "./parts";
import { fill, mograCopy } from "./strings";

/** The couple in the order of the invitation: the groom first, unless the data says otherwise. */
function couple(p: SectionProps) {
  const groom = tr(p.data.groom.name, p.locale), bride = tr(p.data.bride.name, p.locale);
  const [a, b] = p.data.brideFirst ? [bride, groom] : [groom, bride];
  return { groom, bride, a, b };
}

/** Text that keeps the line breaks the family typed. */
const Lines = ({ text, className }: { text: string; className?: string }) => <p className={cn("mgr-lines-kept", className)}>{text}</p>;

/** What the page needs once, brought by its first Mogra section: on a Mogra site music, share and toast. */
function Once({ p }: { p: SectionProps }) {
  const { a, b } = couple(p);
  return p.config.base === "mogra" ? <Coins song={photoUrl(p.data.music?.url)} share={p.live ? { url: p.live.url, text: `${a} ${p.t.and} ${b}` } : null} t={p.t} /> : null;
}

/** Ground and spacing of one section; two sections on the same ground are parted by a sprig of jasmine. */
function Section({ p, name, id, className, children }: { p: SectionProps; name: SectionKey; id?: string; className?: string; children: ReactNode }) {
  const at = neighbours(p, name), ground = groundOf(name);
  return (
    <>
      <section id={id ?? name} className={cn("mgr mgr-section", `mgr-${ground}`, className)} data-before={at.before} data-after={at.after}>
        {children}
        {at.after === ground && <Pic name="sprig" className="mgr-divider" />}
        <Reveal />
      </section>
      {at.first && <Once p={p} />}
    </>
  );
}

function Heading({ title, lede, children }: { title: string; lede?: string; children?: ReactNode }) {
  return (
    <header className="mgr-heading" data-rise="">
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

function Directions({ href, label, className = "mgr-pill" }: { href: string | null; label: string; className?: string }) {
  if (!href) return null;
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      <MapPin aria-hidden /> {label}
    </a>
  );
}

// ───────────────────────────── 1. first screen ─────────────────────────────

/** Names, date and place written in the full moon, between strands of jasmine. */
export function MograHero(p: SectionProps) {
  const c = mograCopy(p.locale), { a, b } = couple(p), at = neighbours(p, "hero");
  const when = dateWords(p.data.date, p.locale), city = tr(p.data.city, p.locale), venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(city.toLowerCase()) ? "" : city].filter(Boolean).join(", ");
  // a short blessing of the family heads the moon; a longer one stands in the invitation only
  const blessing = p.data.blessing?.trim() ?? "", short = blessing.length <= 40 && !blessing.includes("\n") ? blessing : "";
  return (
    <>
      <section id="hero" className="mgr mgr-hero">
        <Stage>
          <div className="mgr-words">
            <p className="mgr-bless">{short || c.bless}</p>
            <Names fit={fitNames(a, b)} and={c.and} as="h1" />
            {when && <p className="mgr-day">{when.full}</p>}
            {place && <p className="mgr-place">{place}</p>}
          </div>
        </Stage>
        <Reveal />
      </section>
      {at.first && <Once p={p} />}
    </>
  );
}

// ───────────────────────────── 2. prayer and invitation ─────────────────────────────

/** A garland of jasmine, then the prayer, the elders and the invitation. */
export function MograInvitation(p: SectionProps) {
  const c = mograCopy(p.locale), { a, b } = couple(p), d = p.data;
  const prayer = d.blessing?.trim() ?? "", blessed = tr(d.blessedBy, p.locale), elders = tr(d.grandparents, p.locale);
  const text = tr(d.invitation, p.locale) || (p.config.sections.some((s) => s.key === "welcome" && s.enabled) ? "" : tr(d.welcome, p.locale)) || fill(c.invite, { a, b });
  return (
    <Section p={p} name="invitation" className="mgr-invitation">
      <div className="mgr-garland" aria-hidden />
      <div className="mgr-in mgr-prayer">
        {prayer && <Lines text={prayer} className={`mgr-shloka mgr-shloka-${scriptOf(prayer)}`} />}
        {blessed && <Lines text={blessed} className="mgr-blessed" />}
        {elders && (
          <div data-rise="">
            <p>{c.elders}</p>
            <Lines text={elders} className="mgr-elders" />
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
export function MograWelcome(p: SectionProps) {
  const text = tr(p.data.welcome, p.locale);
  if (!text) return null;
  return (
    <Section p={p} name="welcome">
      <div className="mgr-in mgr-narrow mgr-center">
        <Pic name="bloom" className="mgr-crest" />
        <Heading title={p.t.welcome} />
        <div data-rise="">
          <Lines text={text} className="mgr-large-text" />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 3. bride and groom ─────────────────────────────

/** Two portraits, each in a wreath of jasmine. */
export function MograCouple(p: SectionProps) {
  const c = mograCopy(p.locale);
  const person = (who: "bride" | "groom") => {
    const x = p.data[who], name = tr(x.name, p.locale), parents = tr(x.parents, p.locale), bio = tr(x.bio, p.locale), photo = photoUrl(x.photo), script = scriptOf(name);
    const first = Array.from(new Intl.Segmenter(p.locale).segment(name.trim()), (s) => s.segment)[0] ?? "";
    return (
      <figure className="mgr-person" data-rise="">
        <Wreath photo={photo} alt={name} treatment={photoTreatment(p.data, photo, "original")} letter={{ text: first, script }} sizes="(max-width: 699px) 260px, 300px" />
        <figcaption>
          <h3 className="mgr-name" data-script={script} style={{ "--fit": Math.max(1, ...name.split(/\s+/).map(em)).toFixed(2) } as CSSProperties}>{name}</h3>
          {parents && (
            <>
              <p className="mgr-relation">{who === "bride" ? p.t.daughterOf : p.t.sonOf}</p>
              <Lines text={parents} className="mgr-parents" />
            </>
          )}
        </figcaption>
        {bio && <Lines text={bio} className="mgr-bio" />}
      </figure>
    );
  };
  const order = p.data.brideFirst ? (["bride", "groom"] as const) : (["groom", "bride"] as const);
  return (
    <Section p={p} name="couple">
      <div className="mgr-in">
        <Heading title={c.couple} />
        <div className="mgr-couple">
          {person(order[0])}
          <span className="mgr-and" data-script={scriptOf(c.and)} aria-hidden>{c.and}</span>
          {person(order[1])}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 4. date and countdown ─────────────────────────────

/** The date written in a moon, the time left in four smaller ones. */
export function MograDate(p: SectionProps) {
  const target = weddingMoment(p.data);
  if (!target) return null;
  const c = mograCopy(p.locale), { a, b } = couple(p);
  const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt), timed = !!ceremony;
  const when = dateWords(timed ? target : p.data.date, p.locale);
  if (!when) return null;
  const place = weddingPlace(p.data), title = fill(c.weddingOf, { a, b });
  return (
    <Section p={p} name="countdown">
      <div className="mgr-in mgr-narrow mgr-center">
        <Heading title={p.t.saveTheDate} lede={when.time ? fill(c.begins, { time: when.time }) : undefined} />
        <div className="mgr-date" data-rise="">
          <Pic name="moon" className="mgr-date-moon" sizes="320px" />
          <div>
            <p className="sr-only">{when.full}</p>
            <p aria-hidden>{when.weekday}</p>
            <b aria-hidden>{when.day}</b>
            <p aria-hidden>{when.month} {when.year}</p>
          </div>
        </div>
        <Countdown target={target} labels={c.units} married={p.t.married} locale={p.locale} />
        <div className="mgr-calendar">
          <CalendarButton label={c.calendar} ready={c.calendarDone} title={title} start={timed ? target : `${p.data.date}T09:00:00+05:30`} end={ceremony?.endsAt} location={[place?.name, place?.address].filter(Boolean).join(", ")} description={p.live?.url ?? title} />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 5. celebrations ─────────────────────────────

/** How long the strings of one card after the other are. */
const LENGTHS = [56, 118, 82, 64, 96, 50];

/**
 * Each celebration is a card hanging from two jasmine strings of its own length. Wide screens stagger them in two columns: a card starts its
 * strings where the card above it in the same column ends, so the two chains stay unbroken and the order still reads left, right, left.
 */
export function MograCelebrations(p: SectionProps) {
  if (!hasContent("timeline", p.data)) return null;
  const c = mograCopy(p.locale);
  const card = (e: WeddingEventData, i: number) => {
    const when = dateWords(e.startsAt, p.locale), photo = photoUrl(e.image), where = [e.venue, e.address].filter(Boolean).join(", ");
    const tagline = tr(e.tagline, p.locale), note = tr(e.description, p.locale), brief = note.length <= 90, program = e.program ?? [];
    return (
      <li key={e.id} className="mgr-hanging" style={{ "--col": (i % 2) + 1, "--row": i === 1 ? "1 / span 3" : `${i + 1} / span 2`, "--len": `${LENGTHS[i % LENGTHS.length]}px` } as CSSProperties}>
        <span className="mgr-cords" aria-hidden><i /><i /></span>
        <div className="mgr-event mgr-tablet">
        <Pic name="bloom" className="mgr-clasp" />
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- the family's own photo
          <img src={photo} alt="" className="mgr-event-photo" loading="lazy" decoding="async" data-treatment={photoTreatment(p.data, photo, "original")} />
        ) : (
          <Glyph name={glyphOf(e)} />
        )}
        <h3>{tr(e.name, p.locale)}</h3>
        {when && <p className="mgr-when">{[when.short, when.time].filter(Boolean).join(", ")}</p>}
        {where && <p>{where}</p>}
        {e.dressCode?.trim() && <p className="mgr-aside">{fill(c.dress, { x: e.dressCode.trim() })}</p>}
        {tagline && <p className="mgr-aside">{tagline}</p>}
        {note && brief && <p className="mgr-aside">{note}</p>}
        <Directions href={mapLink(e.venue, e.address, e.mapsUrl)} label={c.directions} />
        {((note && !brief) || program.length > 0) && (
          <details className="mgr-more">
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
      <div className="mgr-in">
        <Heading title={c.events} lede={p.data.events.length > 1 ? c.eventsLede : undefined} />
        <div className="mgr-rail" aria-hidden />
        <ol className="mgr-hang" data-count={p.data.events.length}>{p.data.events.map(card)}</ol>
      </div>
    </Section>
  );
}

// ───────────────────────────── 6. rituals ─────────────────────────────

/** The rituals in order, each beside a moon that waxes: a thin crescent at the first, full at the last. */
export function MograRituals(p: SectionProps) {
  const list = p.data.rituals ?? [];
  if (!list.length) return null;
  const c = mograCopy(p.locale);
  const item = (r: (typeof list)[number], i: number) => {
    const title = tr(r.title, p.locale), native = r.native?.trim() ?? "";
    return (
      <li key={i} data-rise="">
        <span className="mgr-node" aria-hidden>
          <Phase i={i} count={list.length} />
          <b>{localDigits(String(i + 1), p.locale)}</b>
        </span>
        <h3>{title}</h3>
        {native && native !== title && <p className="mgr-native" data-script={scriptOf(native)}>{native}</p>}
        <Lines text={tr(r.text, p.locale)} />
      </li>
    );
  };
  return (
    <Section p={p} name="rituals">
      <div className="mgr-in">
        <Heading title={p.t.ritualsTitle} lede={p.t.ritualsLede} />
        <ol className="mgr-phases">{list.slice(0, 8).map(item)}</ol>
        {list.length > 8 && (
          <details className="mgr-all">
            <summary className="mgr-pill">{c.showAll}</summary>
            <ol className="mgr-phases" start={9}>{list.slice(8).map((r, i) => item(r, i + 8))}</ol>
          </details>
        )}
      </div>
    </Section>
  );
}

// ───────────────────────────── 7. story ─────────────────────────────

/** Milestones along a silver thread, a blossom at each. A single text stands beside a wreath. */
export function MograStory(p: SectionProps) {
  if (!hasContent("story", p.data)) return null;
  const steps = p.data.storyMilestones ?? [], text = tr(p.data.story, p.locale);
  const photo = photoUrl(p.data.storyPhoto) ?? albumPhotos(p.data)[0]?.url ?? null;
  const show = (u: string) => photoTreatment(p.data, u, "original");
  return (
    <Section p={p} name="story">
      <div className="mgr-in">
        <Heading title={p.t.ourStory} lede={steps.length && text ? text : undefined} />
        {steps.length ? (
          <ol className="mgr-line">
            {steps.map((s, i) => {
              const photos = s.photos.map(photoUrl).filter((u): u is string => !!u).slice(0, 2), label = tr(s.label, p.locale), title = tr(s.title, p.locale);
              return (
                <li key={i} data-rise="">
                  <Pic name="bloom" className="mgr-point" />
                  <div>
                    {label && <p className="mgr-when">{localDigits(label, p.locale)}</p>}
                    {title && <h3>{title}</h3>}
                    <Lines text={tr(s.text, p.locale)} />
                    {photos.length > 0 && <div className="mgr-step-photos">{photos.map((u) => <Wreath key={u} className="mgr-wreath-small" photo={u} alt={title} treatment={show(u)} />)}</div>}
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className={photo ? "mgr-tale" : "mgr-narrow mgr-center"} data-rise="">
            {photo && <Wreath className="mgr-wreath-large" photo={photo} treatment={show(photo)} sizes="(max-width: 767px) 300px, 360px" />}
            <Lines text={text} className="mgr-large-text" />
          </div>
        )}
      </div>
    </Section>
  );
}

// ───────────────────────────── 8. gallery ─────────────────────────────

export function MograGallery(p: SectionProps) {
  const photos = albumPhotos(p.data);
  if (!photos.length) return null;
  const c = mograCopy(p.locale);
  return (
    <Section p={p} name="gallery">
      <div className="mgr-in">
        <Heading title={c.gallery} lede={c.galleryLede} />
        <Album photos={photos.map((x) => ({ ...x, treatment: photoTreatment(p.data, x.url, "original") }))} t={p.t} />
      </div>
    </Section>
  );
}

// ───────────────────────────── 9. venue ─────────────────────────────

export function MograVenue(p: SectionProps) {
  const place = weddingPlace(p.data);
  if (!place) return null;
  const c = mograCopy(p.locale), name = place.name ?? tr(p.data.city, p.locale), when = dateWords(weddingMoment(p.data), p.locale);
  return (
    <Section p={p} name="venue">
      <div className="mgr-in mgr-venue">
        <div>
          <Heading title={p.t.venue} />
          <div data-rise="">
            <h3>{name || place.address}</h3>
            {name && place.address && <Lines text={place.address} />}
            {when && <p className="mgr-when">{when.full}</p>}
            <Directions href={mapLink(place.name, place.address, place.mapsUrl)} label={p.t.directions} className="mgr-btn" />
          </div>
        </div>
        <div className="mgr-map-frame" data-rise="">
          <MapEmbed query={[place.name, place.address].filter(Boolean).join(", ")} button={c.map} title={`${p.t.venue}: ${name || place.address}`} className="mgr-map" />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 10. travel ─────────────────────────────

const ICONS: Record<TravelIcon, typeof Plane> = { plane: Plane, train: TrainFront, car: Car, hotel: Hotel, weather: CloudSun, info: Info };

export function MograTravel(p: SectionProps) {
  const list = p.data.travel ?? [];
  if (!list.length) return null;
  return (
    <Section p={p} name="travel">
      <div className="mgr-in">
        <Heading title={p.t.travelTitle} lede={p.t.travelLede} />
        <ul className="mgr-cards">
          {list.map((x, i) => {
            const Icon = ICONS[x.icon] ?? Info;
            return (
              <li key={i} className="mgr-tablet" data-rise="">
                <span className="mgr-bead" aria-hidden><Icon /></span>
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

/** Each colour is a round drop ringed in silver. */
export function MograDress(p: SectionProps) {
  const list = p.data.events.filter((e) => e.dressCode?.trim() || e.colors?.length);
  if (!list.length) return null;
  return (
    <Section p={p} name="dresscode">
      <div className="mgr-in">
        <Heading title={p.t.dressTitle} lede={mograCopy(p.locale).dressLede} />
        <ul className="mgr-dress">
          {list.map((e) => (
            <li key={e.id} className="mgr-tablet" data-rise="">
              <h3>{tr(e.name, p.locale)}</h3>
              {e.dressCode?.trim() && <p>{e.dressCode.trim()}</p>}
              {!!e.colors?.length && (
                <ul className="mgr-colours">
                  {e.colors.map((x, i) => (
                    <li key={i}>
                      <span className="mgr-inlay" style={{ "--stone": x.hex } as CSSProperties} aria-hidden />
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

export function MograFamily(p: SectionProps) {
  const groups = p.data.families.filter((f) => f.members.length > 0);
  if (!groups.length) return null;
  return (
    <Section p={p} name="family">
      <div className="mgr-in">
        <Heading title={p.t.family} />
        <div className="mgr-families" data-count={groups.length}>
          {groups.map((f, i) => {
            const title = tr(f.title, p.locale), photo = photoUrl(f.photo);
            return (
              <div key={i} className="mgr-tablet" data-rise="">
                {photo && <Wreath photo={photo} alt={title} treatment={photoTreatment(p.data, photo, "original")} sizes="240px" />}
                {title && <h3>{title}</h3>}
                <Pic name="sprig" className="mgr-rule" />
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

export function MograReply(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const c = mograCopy(p.locale), by = dateWords(p.data.rsvp.deadline, p.locale);
  return (
    <Section p={p} name="rsvp" className="mgr-reply">
      <div className="mgr-in mgr-narrow">
        <Pic name="bloom" className="mgr-crest" />
        <Heading title={c.rsvp} lede={by ? fill(c.rsvpBy, { date: by.date }) : undefined} />
        <ReplyForm slug={p.live?.slug ?? null} events={p.data.events.map((e) => ({ id: e.id, name: tr(e.short, p.locale) || tr(e.name, p.locale) }))} deadline={p.data.rsvp.deadline} locale={p.locale} c={c} t={p.t} />
      </div>
    </Section>
  );
}

// ───────────────────────────── 14. contact ─────────────────────────────

export function MograContact(p: SectionProps) {
  if (!p.data.contacts.length) return null;
  return (
    <Section p={p} name="contact">
      <div className="mgr-in">
        <Heading title={p.t.contact} />
        <ul className="mgr-contacts" data-count={p.data.contacts.length}>
          {p.data.contacts.map((x, i) => {
            const role = tr(x.role, p.locale), digits = x.phone.replace(/[^\d+]/g, "");
            return (
              <li key={i} className="mgr-tablet" data-rise="">
                <span className="mgr-bead" aria-hidden><Phone /></span>
                <h3>{x.name}</h3>
                {role && <p>{role}</p>}
                <p className="mgr-contact-links">
                  <a className="mgr-pill" href={`tel:${digits}`} aria-label={`${p.t.call}: ${x.name}`}><Phone aria-hidden /> {p.t.call}</a>
                  <a className="mgr-pill" href={`https://wa.me/${digits.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" aria-label={`${p.t.whatsapp}: ${x.name}`}><MessageCircle aria-hidden /> {p.t.whatsapp}</a>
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

/** The closing words and names under the stars, the jasmine bush below. */
export function MograClosing(p: SectionProps) {
  const c = mograCopy(p.locale), { a, b } = couple(p), line = tr(p.data.closing, p.locale) || c.closing, tag = p.data.hashtag?.trim();
  return (
    <Section p={p} name="footer" className="mgr-closing">
      <div className="mgr-garland" aria-hidden />
      <div className="mgr-in mgr-narrow mgr-center" data-rise="">
        <Lines text={line} className="mgr-closing-line" />
        <Names fit={fitNames(a, b)} and={c.and} />
        {tag && <p className="mgr-tag">{tag}</p>}
      </div>
      <div className="mgr-shore" aria-hidden />
      <p className="mgr-made">{p.t.madeWith}</p>
    </Section>
  );
}
