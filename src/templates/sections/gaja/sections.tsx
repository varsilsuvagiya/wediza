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
import { albumPhotos, Elephant, Frame, groundOf, hasContent, Stage, Names, neighbours, photoUrl, Pic, weddingPlace } from "./parts";
import { Procession } from "./procession";
import { fill, gajaCopy } from "./strings";

/** The couple in the order of the invitation: the groom first, unless the data says otherwise. */
function couple(p: SectionProps) {
  const groom = tr(p.data.groom.name, p.locale), bride = tr(p.data.bride.name, p.locale);
  const [a, b] = p.data.brideFirst ? [bride, groom] : [groom, bride];
  return { groom, bride, a, b };
}

/** Text that keeps the line breaks the family typed. */
const Lines = ({ text, className }: { text: string; className?: string }) => <p className={cn("gja-lines-kept", className)}>{text}</p>;

/** What the page needs once, brought by its first Gaja section: on a Gaja site music, share and toast. */
function Once({ p }: { p: SectionProps }) {
  const { a, b } = couple(p);
  return p.config.base === "gaja" ? <Coins song={photoUrl(p.data.music?.url)} share={p.live ? { url: p.live.url, text: `${a} ${p.t.and} ${b}` } : null} t={p.t} /> : null;
}

/** Ground and spacing of one section; two sections on the same ground are parted by a small lotus divider. */
function Section({ p, name, id, className, children }: { p: SectionProps; name: SectionKey; id?: string; className?: string; children: ReactNode }) {
  const at = neighbours(p, name), ground = groundOf(name);
  return (
    <>
      <section id={id ?? name} className={cn("gja gja-section", `gja-${ground}`, className)} data-before={at.before} data-after={at.after}>
        {children}
        {at.after === ground && <Pic name="divider" className="gja-divider" />}
        <Reveal />
      </section>
      {at.first && <Once p={p} />}
    </>
  );
}

function Heading({ title, lede, children }: { title: string; lede?: string; children?: ReactNode }) {
  return (
    <header className="gja-heading" data-rise="">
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

function Directions({ href, label, className = "gja-pill" }: { href: string | null; label: string; className?: string }) {
  if (!href) return null;
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      <MapPin aria-hidden /> {label}
    </a>
  );
}

// ───────────────────────────── 1. first screen ─────────────────────────────

/** Names, date and place under the garland arch the two elephants hold. */
export function GajaHero(p: SectionProps) {
  const c = gajaCopy(p.locale), { a, b } = couple(p), at = neighbours(p, "hero");
  const when = dateWords(p.data.date, p.locale), city = tr(p.data.city, p.locale), venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(city.toLowerCase()) ? "" : city].filter(Boolean).join(", ");
  // a short blessing of the family heads the arch; a longer one stands in the invitation only
  const blessing = p.data.blessing?.trim() ?? "", short = blessing.length <= 40 && !blessing.includes("\n") ? blessing : "";
  return (
    <>
      <section id="hero" className="gja gja-hero">
        <Stage>
          <div className="gja-words">
            <p className="gja-bless">{short || c.bless}</p>
            <Names fit={fitNames(a, b, p.config.typography)} and={c.and} as="h1" />
            {when && <p className="gja-day">{when.date}</p>}
            {place && <p className="gja-place">{place}</p>}
          </div>
        </Stage>
        <Reveal />
      </section>
      {at.first && <Once p={p} />}
    </>
  );
}

// ───────────────────────────── 2. prayer and invitation ─────────────────────────────

/** The prayer, the elders and the invitation under a parasol. */
export function GajaInvitation(p: SectionProps) {
  const c = gajaCopy(p.locale), { a, b } = couple(p), d = p.data;
  const prayer = d.blessing?.trim() ?? "", blessed = tr(d.blessedBy, p.locale), elders = tr(d.grandparents, p.locale);
  const text = tr(d.invitation, p.locale) || (p.config.sections.some((s) => s.key === "welcome" && s.enabled) ? "" : tr(d.welcome, p.locale)) || fill(c.invite, { a, b });
  return (
    <Section p={p} name="invitation" className="gja-invitation">
      <div className="gja-in gja-prayer">
        <Pic name="parasol" className="gja-crest" />
        {prayer && <Lines text={prayer} className={`gja-shloka gja-shloka-${scriptOf(prayer)}`} />}
        {blessed && <Lines text={blessed} className="gja-blessed" />}
        {elders && (
          <div data-rise="">
            <p>{c.elders}</p>
            <Lines text={elders} className="gja-elders" />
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
export function GajaWelcome(p: SectionProps) {
  const text = tr(p.data.welcome, p.locale);
  if (!text) return null;
  return (
    <Section p={p} name="welcome">
      <div className="gja-in gja-narrow gja-center">
        <Pic name="parasol" className="gja-crest" />
        <Heading title={p.t.welcome} />
        <div data-rise="">
          <Lines text={text} className="gja-large-text" />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 3. bride and groom ─────────────────────────────

/** Two framed portraits. */
export function GajaCouple(p: SectionProps) {
  const c = gajaCopy(p.locale);
  const person = (who: "bride" | "groom") => {
    const x = p.data[who], name = tr(x.name, p.locale), parents = tr(x.parents, p.locale), bio = tr(x.bio, p.locale), photo = photoUrl(x.photo), script = scriptOf(name);
    const first = Array.from(new Intl.Segmenter(p.locale).segment(name.trim()), (s) => s.segment)[0] ?? "";
    return (
      <figure className="gja-person" data-rise="">
        <Frame photo={photo} alt={name} treatment={photoTreatment(p.data, photo, "original")} letter={{ text: first, script }} />
        <figcaption>
          <h3 className="gja-name" data-script={script} style={{ "--fit": Math.max(1, ...name.split(/\s+/).map(em)).toFixed(2) } as CSSProperties}>{name}</h3>
          {parents && (
            <>
              <p className="gja-relation">{who === "bride" ? p.t.daughterOf : p.t.sonOf}</p>
              <Lines text={parents} className="gja-parents" />
            </>
          )}
        </figcaption>
        {bio && <Lines text={bio} className="gja-bio" />}
      </figure>
    );
  };
  const order = p.data.brideFirst ? (["bride", "groom"] as const) : (["groom", "bride"] as const);
  return (
    <Section p={p} name="couple">
      <div className="gja-in">
        <Heading title={c.couple} />
        <div className="gja-couple">
          {person(order[0])}
          <span className="gja-and" data-script={scriptOf(c.and)} aria-hidden>{c.and}</span>
          {person(order[1])}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 4. date and countdown ─────────────────────────────

/** The date in a round gold medallion, the time left in four roundels. */
export function GajaDate(p: SectionProps) {
  const target = weddingMoment(p.data);
  if (!target) return null;
  const c = gajaCopy(p.locale), { a, b } = couple(p);
  const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt), timed = !!ceremony;
  const when = dateWords(timed ? target : p.data.date, p.locale);
  if (!when) return null;
  const place = weddingPlace(p.data), title = fill(c.weddingOf, { a, b });
  return (
    <Section p={p} name="countdown">
      <div className="gja-in gja-narrow gja-center">
        <Heading title={p.t.saveTheDate} lede={when.time ? fill(c.begins, { time: when.time }) : undefined} />
        <div className="gja-date" data-rise="">
          <p className="sr-only">{when.full}</p>
          <p aria-hidden>{when.weekday}</p>
          <b aria-hidden>{when.day}</b>
          <p aria-hidden>{when.month} {when.year}</p>
        </div>
        <Countdown target={target} labels={c.units} married={p.t.married} locale={p.locale} />
        <div className="gja-calendar">
          <CalendarButton label={c.calendar} ready={c.calendarDone} title={title} start={timed ? target : `${p.data.date}T09:00:00+05:30`} end={ceremony?.endsAt} location={[place?.name, place?.address].filter(Boolean).join(", ")} description={p.live?.url ?? title} />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 5. celebrations ─────────────────────────────

/** The celebrations as a procession: an elephant leads, then one banner for each, along a red carpet that scrolls sideways. */
export function GajaCelebrations(p: SectionProps) {
  if (!hasContent("timeline", p.data)) return null;
  const c = gajaCopy(p.locale);
  const banner = (e: WeddingEventData, i: number) => {
    const when = dateWords(e.startsAt, p.locale), photo = photoUrl(e.image), where = [e.venue, e.address].filter(Boolean).join(", ");
    const tagline = tr(e.tagline, p.locale), note = tr(e.description, p.locale), brief = note.length <= 90, program = e.program ?? [];
    return (
      <li key={e.id} className="gja-station">
        <div className="gja-banner">
          <div className="gja-banner-head">
            {when && (
              <p className="gja-roundel">
                <b>{when.day}</b>
                <span>{when.monthShort}</span>
              </p>
            )}
            <h3>{tr(e.name, p.locale)}</h3>
            {when && <p>{[when.weekday, when.time].filter(Boolean).join(", ")}</p>}
          </div>
          <div className="gja-banner-body">
            {photo && (
              // eslint-disable-next-line @next/next/no-img-element -- the family's own photo
              <img src={photo} alt="" className="gja-event-photo" loading="lazy" decoding="async" data-treatment={photoTreatment(p.data, photo, "original")} />
            )}
            {where && <p>{where}</p>}
            {e.dressCode?.trim() && <p className="gja-aside">{fill(c.dress, { x: e.dressCode.trim() })}</p>}
            {tagline && <p className="gja-aside">{tagline}</p>}
            {note && brief && <p className="gja-aside">{note}</p>}
            <Directions href={mapLink(e.venue, e.address, e.mapsUrl)} label={c.directions} />
            {((note && !brief) || program.length > 0) && (
              <details className="gja-more">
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
        </div>
        <span className="gja-milestone" aria-hidden>{localDigits(String(i + 1), p.locale)}</span>
      </li>
    );
  };
  return (
    <Section p={p} name="timeline">
      <div className="gja-in">
        <Heading title={c.events} lede={p.data.events.length > 1 ? c.eventsLede : undefined} />
        <Procession label={c.procession} prev={c.prev} next={c.next}>
          <ol className="gja-stations">
            <li className="gja-leader" aria-hidden>
              <Elephant sizes="180px" />
            </li>
            {p.data.events.map(banner)}
          </ol>
        </Procession>
      </div>
    </Section>
  );
}

// ───────────────────────────── 6. rituals ─────────────────────────────

/** The ceremonies written one under another on a palace scroll, each with its large number. */
export function GajaRituals(p: SectionProps) {
  const list = p.data.rituals ?? [];
  if (!list.length) return null;
  const c = gajaCopy(p.locale);
  const item = (r: (typeof list)[number], i: number) => {
    const title = tr(r.title, p.locale), native = r.native?.trim() ?? "";
    return (
      <li key={i} className="gja-rite" data-rise="">
        <b aria-hidden>{localDigits(String(i + 1), p.locale)}</b>
        <div>
          <h3>{title}</h3>
          {native && native !== title && <p className="gja-native" data-script={scriptOf(native)}>{native}</p>}
          <Lines text={tr(r.text, p.locale)} />
        </div>
      </li>
    );
  };
  return (
    <Section p={p} name="rituals">
      <div className="gja-in">
        <Heading title={p.t.ritualsTitle} lede={p.t.ritualsLede} />
        <div className="gja-scroll">
          <ol className="gja-rites">{list.slice(0, 8).map(item)}</ol>
          {list.length > 8 && (
            <details className="gja-all">
              <summary className="gja-pill">{c.showAll}</summary>
              <ol className="gja-rites" start={9}>{list.slice(8).map((r, i) => item(r, i + 8))}</ol>
            </details>
          )}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 7. story ─────────────────────────────

/** Milestones along a brass thread, each marked by a point of light. A single text stands beside a large frame. */
export function GajaStory(p: SectionProps) {
  if (!hasContent("story", p.data)) return null;
  const steps = p.data.storyMilestones ?? [], text = tr(p.data.story, p.locale);
  const photo = photoUrl(p.data.storyPhoto) ?? albumPhotos(p.data)[0]?.url ?? null;
  const show = (u: string) => photoTreatment(p.data, u, "original");
  return (
    <Section p={p} name="story">
      <div className="gja-in">
        <Heading title={p.t.ourStory} lede={steps.length && text ? text : undefined} />
        {steps.length ? (
          <ol className="gja-line">
            {steps.map((s, i) => {
              const photos = s.photos.map(photoUrl).filter((u): u is string => !!u).slice(0, 2), label = tr(s.label, p.locale), title = tr(s.title, p.locale);
              return (
                <li key={i} data-rise="">
                  <i className="gja-point" aria-hidden />
                  <div>
                    {label && <p className="gja-when">{localDigits(label, p.locale)}</p>}
                    {title && <h3>{title}</h3>}
                    <Lines text={tr(s.text, p.locale)} />
                    {photos.length > 0 && <div className="gja-step-photos">{photos.map((u) => <Frame key={u} className="gja-frame-small" photo={u} alt={title} treatment={show(u)} />)}</div>}
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className={photo ? "gja-tale" : "gja-narrow gja-center"} data-rise="">
            {photo && <Frame className="gja-frame-large" photo={photo} treatment={show(photo)} />}
            <Lines text={text} className="gja-large-text" />
          </div>
        )}
      </div>
    </Section>
  );
}

// ───────────────────────────── 8. gallery ─────────────────────────────

export function GajaGallery(p: SectionProps) {
  const photos = albumPhotos(p.data);
  if (!photos.length) return null;
  const c = gajaCopy(p.locale);
  return (
    <Section p={p} name="gallery">
      <div className="gja-in">
        <Heading title={c.gallery} lede={c.galleryLede} />
        <Album photos={photos.map((x) => ({ ...x, treatment: photoTreatment(p.data, x.url, "original") }))} t={p.t} />
      </div>
    </Section>
  );
}

// ───────────────────────────── 9. venue ─────────────────────────────

export function GajaVenue(p: SectionProps) {
  const place = weddingPlace(p.data);
  if (!place) return null;
  const c = gajaCopy(p.locale), name = place.name ?? tr(p.data.city, p.locale), when = dateWords(weddingMoment(p.data), p.locale);
  return (
    <Section p={p} name="venue">
      <div className="gja-in gja-venue">
        <div>
          <Heading title={p.t.venue} />
          <div data-rise="">
            <h3>{name || place.address}</h3>
            {name && place.address && <Lines text={place.address} />}
            {when && <p className="gja-when">{when.full}</p>}
            <Directions href={mapLink(place.name, place.address, place.mapsUrl)} label={p.t.directions} className="gja-btn" />
          </div>
        </div>
        <div className="gja-map-arch" data-rise="">
          <MapEmbed query={[place.name, place.address].filter(Boolean).join(", ")} button={c.map} title={`${p.t.venue}: ${name || place.address}`} className="gja-map" />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 10. travel ─────────────────────────────

const ICONS: Record<TravelIcon, typeof Plane> = { plane: Plane, train: TrainFront, car: Car, hotel: Hotel, weather: CloudSun, info: Info };

export function GajaTravel(p: SectionProps) {
  const list = p.data.travel ?? [];
  if (!list.length) return null;
  return (
    <Section p={p} name="travel">
      <div className="gja-in">
        <Heading title={p.t.travelTitle} lede={p.t.travelLede} />
        <ul className="gja-cards">
          {list.map((x, i) => {
            const Icon = ICONS[x.icon] ?? Info;
            return (
              <li key={i} className="gja-item" data-rise="">
                <span className="gja-bead" aria-hidden><Icon /></span>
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
export function GajaDress(p: SectionProps) {
  const list = p.data.events.filter((e) => e.dressCode?.trim() || e.colors?.length);
  if (!list.length) return null;
  return (
    <Section p={p} name="dresscode">
      <div className="gja-in">
        <Heading title={p.t.dressTitle} lede={gajaCopy(p.locale).dressLede} />
        <ul className="gja-dress">
          {list.map((e) => (
            <li key={e.id} className="gja-item" data-rise="">
              <h3>{tr(e.name, p.locale)}</h3>
              {e.dressCode?.trim() && <p>{e.dressCode.trim()}</p>}
              {!!e.colors?.length && (
                <ul className="gja-colours">
                  {e.colors.map((x, i) => (
                    <li key={i}>
                      <span className="gja-inlay" style={{ "--stone": x.hex } as CSSProperties} aria-hidden />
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

export function GajaFamily(p: SectionProps) {
  const groups = p.data.families.filter((f) => f.members.length > 0);
  if (!groups.length) return null;
  return (
    <Section p={p} name="family">
      <div className="gja-in">
        <Heading title={p.t.family} />
        <div className="gja-families" data-count={groups.length}>
          {groups.map((f, i) => {
            const title = tr(f.title, p.locale), photo = photoUrl(f.photo);
            return (
              <div key={i} className="gja-item" data-rise="">
                {photo && <Frame className="gja-frame-large" photo={photo} alt={title} treatment={photoTreatment(p.data, photo, "original")} />}
                {title && <h3>{title}</h3>}
                <Pic name="divider" className="gja-rule" />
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

export function GajaReply(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const c = gajaCopy(p.locale), by = dateWords(p.data.rsvp.deadline, p.locale);
  return (
    <Section p={p} name="rsvp" className="gja-reply">
      <div className="gja-in gja-narrow">
        <Pic name="parasol" className="gja-crest" />
        <Heading title={c.rsvp} lede={by ? fill(c.rsvpBy, { date: by.date }) : undefined} />
        <ReplyForm slug={p.live?.slug ?? null} events={p.data.events.map((e) => ({ id: e.id, name: tr(e.short, p.locale) || tr(e.name, p.locale) }))} deadline={p.data.rsvp.deadline} locale={p.locale} c={c} t={p.t} />
      </div>
    </Section>
  );
}

// ───────────────────────────── 14. contact ─────────────────────────────

export function GajaContact(p: SectionProps) {
  if (!p.data.contacts.length) return null;
  return (
    <Section p={p} name="contact">
      <div className="gja-in">
        <Heading title={p.t.contact} />
        <ul className="gja-contacts" data-count={p.data.contacts.length}>
          {p.data.contacts.map((x, i) => {
            const role = tr(x.role, p.locale), digits = x.phone.replace(/[^\d+]/g, "");
            return (
              <li key={i} className="gja-item" data-rise="">
                <span className="gja-bead" aria-hidden><Phone /></span>
                <h3>{x.name}</h3>
                {role && <p>{role}</p>}
                <p className="gja-contact-links">
                  <a className="gja-pill" href={`tel:${digits}`} aria-label={`${p.t.call}: ${x.name}`}><Phone aria-hidden /> {p.t.call}</a>
                  <a className="gja-pill" href={`https://wa.me/${digits.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" aria-label={`${p.t.whatsapp}: ${x.name}`}><MessageCircle aria-hidden /> {p.t.whatsapp}</a>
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

/** The closing words and names on crimson brocade; the two elephants salute from the red carpet. */
export function GajaClosing(p: SectionProps) {
  const c = gajaCopy(p.locale), { a, b } = couple(p), line = tr(p.data.closing, p.locale) || c.closing, tag = p.data.hashtag?.trim();
  return (
    <Section p={p} name="footer" className="gja-closing">
      <div className="gja-valance" aria-hidden />
      <div className="gja-in gja-narrow gja-center" data-rise="">
        <Lines text={line} className="gja-closing-line" />
        <Names fit={fitNames(a, b, p.config.typography)} and={c.and} />
        {tag && <p className="gja-tag">{tag}</p>}
      </div>
      <div className="gja-salute" aria-hidden>
        <Elephant />
        <Elephant />
      </div>
      <p className="gja-made">{p.t.madeWith}</p>
    </Section>
  );
}
