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
import { albumPhotos, Field, Fire, Frame, groundOf, hasContent, Heaps, Kalash, Names, neighbours, photoUrl, Pic, weddingPlace } from "./parts";
import { fill, saptapadiCopy } from "./strings";

/** The couple in the order of the invitation: the groom first, unless the data says otherwise. */
function couple(p: SectionProps) {
  const groom = tr(p.data.groom.name, p.locale), bride = tr(p.data.bride.name, p.locale);
  const [a, b] = p.data.brideFirst ? [bride, groom] : [groom, bride];
  return { groom, bride, a, b };
}

/** On a dark page colour the words on the light marble arch keep their own dark inks. */
function dusk(hex: string): boolean {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 120;
}

/** Text that keeps the line breaks the family typed. */
const Lines = ({ text, className }: { text: string; className?: string }) => <p className={cn("spt-lines-kept", className)}>{text}</p>;

/** What the page needs once, brought by its first Saptapadi section: on an Saptapadi site music, share and toast. */
function Once({ p }: { p: SectionProps }) {
  const { a, b } = couple(p);
  return p.config.base === "saptapadi" ? <Coins song={photoUrl(p.data.music?.url)} share={p.live ? { url: p.live.url, text: `${a} ${p.t.and} ${b}` } : null} t={p.t} /> : null;
}

/** Ground and spacing of one section; two sections on the same ground are parted by a small flame divider. */
function Section({ p, name, id, className, children }: { p: SectionProps; name: SectionKey; id?: string; className?: string; children: ReactNode }) {
  const at = neighbours(p, name), ground = groundOf(name);
  return (
    <>
      <section id={id ?? name} className={cn("spt spt-section", `spt-${ground}`, className)} data-before={at.before} data-after={at.after}>
        {children}
        {at.after === ground && <Pic name="divider" className="spt-divider" />}
        <Reveal />
      </section>
      {at.first && <Once p={p} />}
    </>
  );
}

function Heading({ title, lede, children }: { title: string; lede?: string; children?: ReactNode }) {
  return (
    <header className="spt-heading" data-rise="">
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

function Directions({ href, label, className = "spt-pill" }: { href: string | null; label: string; className?: string }) {
  if (!href) return null;
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      <MapPin aria-hidden /> {label}
    </a>
  );
}

// ───────────────────────────── 1. first screen ─────────────────────────────

/** The mandap at night: an ivory arch with names, date and place, the sacred fire below and the seven heaps before it. */
export function SaptapadiHero(p: SectionProps) {
  const c = saptapadiCopy(p.locale), { a, b } = couple(p), at = neighbours(p, "hero");
  const when = dateWords(p.data.date, p.locale), city = tr(p.data.city, p.locale), venue = p.data.venue?.name ?? "";
  const place = [venue, venue.toLowerCase().includes(city.toLowerCase()) ? "" : city].filter(Boolean).join(", ");
  // a short blessing of the family heads the panel; a longer one stands in the invitation only
  const blessing = p.data.blessing?.trim() ?? "", short = blessing.length <= 40 && !blessing.includes("\n") ? blessing : "";
  return (
    <>
      <section id="hero" className={cn("spt spt-hero", dusk(p.config.palette.bg) && "spt-dusk")}>
        <div className="spt-scene">
          <Field />
          <div className="spt-toran" aria-hidden />
          <div className="spt-words">
            <p className="spt-bless">{short || c.bless}</p>
            <p className="spt-together">{p.t.withFamilies}</p>
            <Names fit={fitNames(a, b, p.config.typography)} and={c.and} as="h1" />
            <Pic name="divider" className="spt-words-divider" eager />
            {when && <p className="spt-day">{when.full}</p>}
            {place && <p className="spt-place">{place}</p>}
          </div>
          <Fire />
          <Heaps />
        </div>
        <Reveal />
      </section>
      {at.first && <Once p={p} />}
    </>
  );
}

// ───────────────────────────── 2. prayer and invitation ─────────────────────────────

/** A toran, then the prayer, the elders and the invitation. */
export function SaptapadiInvitation(p: SectionProps) {
  const c = saptapadiCopy(p.locale), { a, b } = couple(p), d = p.data;
  const prayer = d.blessing?.trim() ?? "", blessed = tr(d.blessedBy, p.locale), elders = tr(d.grandparents, p.locale);
  const text = tr(d.invitation, p.locale) || (p.config.sections.some((s) => s.key === "welcome" && s.enabled) ? "" : tr(d.welcome, p.locale)) || fill(c.invite, { a, b });
  return (
    <Section p={p} name="invitation" className="spt-invitation">
      <div className="spt-toran" aria-hidden />
      <div className="spt-in spt-prayer">
        {prayer && <Lines text={prayer} className={`spt-shloka spt-shloka-${scriptOf(prayer)}`} />}
        {blessed && <Lines text={blessed} className="spt-blessed" />}
        {elders && (
          <div data-rise="">
            <p>{c.elders}</p>
            <Lines text={elders} className="spt-elders" />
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
export function SaptapadiWelcome(p: SectionProps) {
  const text = tr(p.data.welcome, p.locale);
  if (!text) return null;
  return (
    <Section p={p} name="welcome">
      <div className="spt-in spt-narrow spt-center">
        <Pic name="ev-kalash" className="spt-crest" sizes="96px" />
        <Heading title={p.t.welcome} />
        <div data-rise="">
          <Lines text={text} className="spt-large-text" />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 3. bride and groom ─────────────────────────────

/** Two arched frames. */
export function SaptapadiCouple(p: SectionProps) {
  const c = saptapadiCopy(p.locale);
  const person = (who: "bride" | "groom") => {
    const x = p.data[who], name = tr(x.name, p.locale), parents = tr(x.parents, p.locale), bio = tr(x.bio, p.locale), photo = photoUrl(x.photo), script = scriptOf(name);
    const first = Array.from(new Intl.Segmenter(p.locale).segment(name.trim()), (s) => s.segment)[0] ?? "";
    return (
      <figure className="spt-person" data-rise="">
        <Frame photo={photo} alt={name} treatment={photoTreatment(p.data, photo, "original")} letter={{ text: first, script }} sizes="(max-width: 699px) 220px, 280px" />
        <figcaption>
          <h3 className="spt-name" data-script={script} style={{ "--fit": Math.max(1, ...name.split(/\s+/).map(em)).toFixed(2) } as CSSProperties}>{name}</h3>
          {parents && (
            <>
              <p className="spt-relation">{who === "bride" ? p.t.daughterOf : p.t.sonOf}</p>
              <Lines text={parents} className="spt-parents" />
            </>
          )}
        </figcaption>
        {bio && <Lines text={bio} className="spt-bio" />}
      </figure>
    );
  };
  const order = p.data.brideFirst ? (["bride", "groom"] as const) : (["groom", "bride"] as const);
  return (
    <Section p={p} name="couple">
      <div className="spt-in">
        <Heading title={c.couple} />
        <div className="spt-couple">
          {person(order[0])}
          <span className="spt-and" data-script={scriptOf(c.and)} aria-hidden>{c.and}</span>
          {person(order[1])}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 4. date and countdown ─────────────────────────────

/** The date on one card, the time left in four squares. */
export function SaptapadiDate(p: SectionProps) {
  const target = weddingMoment(p.data);
  if (!target) return null;
  const c = saptapadiCopy(p.locale), { a, b } = couple(p);
  const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt), timed = !!ceremony;
  const when = dateWords(timed ? target : p.data.date, p.locale);
  if (!when) return null;
  const place = weddingPlace(p.data), title = fill(c.weddingOf, { a, b });
  return (
    <Section p={p} name="countdown">
      <div className="spt-in spt-narrow spt-center">
        <Heading title={p.t.saveTheDate} lede={when.time ? fill(c.begins, { time: when.time }) : undefined} />
        <div className="spt-tablet spt-date" data-rise="">
          <p className="sr-only">{when.full}</p>
          <p aria-hidden>{when.weekday}</p>
          <b aria-hidden>{when.day}</b>
          <p aria-hidden>{when.month} {when.year}</p>
        </div>
        <Countdown target={target} labels={c.units} married={p.t.married} locale={p.locale} />
        <div className="spt-calendar">
          <CalendarButton label={c.calendar} ready={c.calendarDone} title={title} start={timed ? target : `${p.data.date}T09:00:00+05:30`} end={ceremony?.endsAt} location={[place?.name, place?.address].filter(Boolean).join(", ")} description={p.live?.url ?? title} />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 5. celebrations ─────────────────────────────

const PICTURE: Record<string, ArtName> = { haldi: "ev-haldi", mehndi: "ev-mehndi", garba: "ev-sangeet", sangeet: "ev-sangeet", ceremony: "ev-mandap", reception: "ev-varmala" };
/** Events the family named themselves get the picture their name asks for, otherwise a diya on a lotus. */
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

/** One card with an arched tile for each celebration. */
export function SaptapadiCelebrations(p: SectionProps) {
  if (!hasContent("timeline", p.data)) return null;
  const c = saptapadiCopy(p.locale);
  const card = (e: WeddingEventData) => {
    const when = dateWords(e.startsAt, p.locale), photo = photoUrl(e.image), where = [e.venue, e.address].filter(Boolean).join(", ");
    const tagline = tr(e.tagline, p.locale), note = tr(e.description, p.locale), brief = note.length <= 90, program = e.program ?? [];
    return (
      <li key={e.id} className="spt-event spt-tablet" data-rise="">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- the family's own photo
          <img src={photo} alt="" className="spt-event-art spt-event-photo" loading="lazy" decoding="async" data-treatment={photoTreatment(p.data, photo, "original")} />
        ) : (
          <Pic name={pictureOf(e)} className="spt-event-art" sizes="112px" />
        )}
        <h3>{tr(e.name, p.locale)}</h3>
        {when && <p className="spt-when">{[when.short, when.time].filter(Boolean).join(", ")}</p>}
        {where && <p>{where}</p>}
        {e.dressCode?.trim() && <p className="spt-aside">{fill(c.dress, { x: e.dressCode.trim() })}</p>}
        {tagline && <p className="spt-aside">{tagline}</p>}
        {note && brief && <p className="spt-aside">{note}</p>}
        <Directions href={mapLink(e.venue, e.address, e.mapsUrl)} label={c.directions} />
        {((note && !brief) || program.length > 0) && (
          <details className="spt-more">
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
      </li>
    );
  };
  return (
    <Section p={p} name="timeline">
      <div className="spt-in">
        <Heading title={c.events} lede={p.data.events.length > 1 ? c.eventsLede : undefined} />
        <ol className="spt-events">{p.data.events.map(card)}</ol>
      </div>
    </Section>
  );
}

// ───────────────────────────── 6. rituals ─────────────────────────────

/** A path of rice heaps down the night, one card for each step. Seven of them are headed as the seven steps. */
export function SaptapadiRituals(p: SectionProps) {
  const list = p.data.rituals ?? [];
  if (!list.length) return null;
  const c = saptapadiCopy(p.locale), seven = list.length === 7;
  const item = (r: (typeof list)[number], i: number) => {
    const title = tr(r.title, p.locale), native = r.native?.trim() ?? "";
    return (
      <li key={i} data-rise="">
        <span className="spt-node" aria-hidden>
          <Pic name="heap" />
          <b>{localDigits(String(i + 1), p.locale)}</b>
        </span>
        <div className="spt-tablet">
          <h3>{title}</h3>
          {native && native !== title && <p className="spt-native" data-script={scriptOf(native)}>{native}</p>}
          <Lines text={tr(r.text, p.locale)} />
        </div>
      </li>
    );
  };
  return (
    <Section p={p} name="rituals">
      <div className="spt-in">
        <Heading title={seven ? c.steps : p.t.ritualsTitle} lede={seven ? c.stepsLede : p.t.ritualsLede} />
        <ol className="spt-steps">{list.slice(0, 7).map(item)}</ol>
        {list.length > 7 && (
          <details className="spt-all">
            <summary className="spt-pill">{c.showAll}</summary>
            <ol className="spt-steps" start={8}>{list.slice(7).map((r, i) => item(r, i + 7))}</ol>
          </details>
        )}
        <Fire className="spt-path-fire" />
      </div>
    </Section>
  );
}

// ───────────────────────────── 7. story ─────────────────────────────

/** Milestones along a brass thread, each marked by a point of light. A single text stands beside a large frame. */
export function SaptapadiStory(p: SectionProps) {
  if (!hasContent("story", p.data)) return null;
  const steps = p.data.storyMilestones ?? [], text = tr(p.data.story, p.locale);
  const photo = photoUrl(p.data.storyPhoto) ?? albumPhotos(p.data)[0]?.url ?? null;
  const show = (u: string) => photoTreatment(p.data, u, "original");
  return (
    <Section p={p} name="story">
      <div className="spt-in">
        <Heading title={p.t.ourStory} lede={steps.length && text ? text : undefined} />
        {steps.length ? (
          <ol className="spt-line">
            {steps.map((s, i) => {
              const photos = s.photos.map(photoUrl).filter((u): u is string => !!u).slice(0, 2), label = tr(s.label, p.locale), title = tr(s.title, p.locale);
              return (
                <li key={i} data-rise="">
                  <i className="spt-point" aria-hidden />
                  <div>
                    {label && <p className="spt-when">{localDigits(label, p.locale)}</p>}
                    {title && <h3>{title}</h3>}
                    <Lines text={tr(s.text, p.locale)} />
                    {photos.length > 0 && <div className="spt-step-photos">{photos.map((u) => <Frame key={u} className="spt-frame-small" photo={u} alt={title} treatment={show(u)} />)}</div>}
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className={photo ? "spt-tale" : "spt-narrow spt-center"} data-rise="">
            {photo && <Frame className="spt-frame-large" photo={photo} treatment={show(photo)} sizes="(max-width: 767px) 280px, 364px" />}
            <Lines text={text} className="spt-large-text" />
          </div>
        )}
      </div>
    </Section>
  );
}

// ───────────────────────────── 8. gallery ─────────────────────────────

export function SaptapadiGallery(p: SectionProps) {
  const photos = albumPhotos(p.data);
  if (!photos.length) return null;
  const c = saptapadiCopy(p.locale);
  return (
    <Section p={p} name="gallery">
      <div className="spt-in">
        <Heading title={c.gallery} lede={c.galleryLede} />
        <Album photos={photos.map((x) => ({ ...x, treatment: photoTreatment(p.data, x.url, "original") }))} t={p.t} />
      </div>
    </Section>
  );
}

// ───────────────────────────── 9. venue ─────────────────────────────

export function SaptapadiVenue(p: SectionProps) {
  const place = weddingPlace(p.data);
  if (!place) return null;
  const c = saptapadiCopy(p.locale), name = place.name ?? tr(p.data.city, p.locale), when = dateWords(weddingMoment(p.data), p.locale);
  return (
    <Section p={p} name="venue">
      <div className="spt-in spt-venue">
        <div>
          <Heading title={p.t.venue} />
          <div data-rise="">
            <h3>{name || place.address}</h3>
            {name && place.address && <Lines text={place.address} />}
            {when && <p className="spt-when">{when.full}</p>}
            <Directions href={mapLink(place.name, place.address, place.mapsUrl)} label={p.t.directions} className="spt-btn" />
          </div>
        </div>
        <div className="spt-map-arch" data-rise="">
          <MapEmbed query={[place.name, place.address].filter(Boolean).join(", ")} button={c.map} title={`${p.t.venue}: ${name || place.address}`} className="spt-map" />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 10. travel ─────────────────────────────

const ICONS: Record<TravelIcon, typeof Plane> = { plane: Plane, train: TrainFront, car: Car, hotel: Hotel, weather: CloudSun, info: Info };

export function SaptapadiTravel(p: SectionProps) {
  const list = p.data.travel ?? [];
  if (!list.length) return null;
  return (
    <Section p={p} name="travel">
      <div className="spt-in">
        <Heading title={p.t.travelTitle} lede={p.t.travelLede} />
        <ul className="spt-cards">
          {list.map((x, i) => {
            const Icon = ICONS[x.icon] ?? Info;
            return (
              <li key={i} className="spt-tablet" data-rise="">
                <span className="spt-bead" aria-hidden><Icon /></span>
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
export function SaptapadiDress(p: SectionProps) {
  const list = p.data.events.filter((e) => e.dressCode?.trim() || e.colors?.length);
  if (!list.length) return null;
  return (
    <Section p={p} name="dresscode">
      <div className="spt-in">
        <Heading title={p.t.dressTitle} lede={saptapadiCopy(p.locale).dressLede} />
        <ul className="spt-dress">
          {list.map((e) => (
            <li key={e.id} className="spt-tablet" data-rise="">
              <h3>{tr(e.name, p.locale)}</h3>
              {e.dressCode?.trim() && <p>{e.dressCode.trim()}</p>}
              {!!e.colors?.length && (
                <ul className="spt-colours">
                  {e.colors.map((x, i) => (
                    <li key={i}>
                      <span className="spt-inlay" style={{ "--stone": x.hex } as CSSProperties} aria-hidden />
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

export function SaptapadiFamily(p: SectionProps) {
  const groups = p.data.families.filter((f) => f.members.length > 0);
  if (!groups.length) return null;
  return (
    <Section p={p} name="family">
      <div className="spt-in">
        <Heading title={p.t.family} />
        <div className="spt-families" data-count={groups.length}>
          {groups.map((f, i) => {
            const title = tr(f.title, p.locale), photo = photoUrl(f.photo);
            return (
              <div key={i} className="spt-tablet" data-rise="">
                {photo && <Frame className="spt-frame-large" photo={photo} alt={title} treatment={photoTreatment(p.data, photo, "original")} sizes="280px" />}
                {title && <h3>{title}</h3>}
                <Pic name="divider" className="spt-rule" />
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

export function SaptapadiReply(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const c = saptapadiCopy(p.locale), by = dateWords(p.data.rsvp.deadline, p.locale);
  return (
    <Section p={p} name="rsvp" className="spt-reply">
      <div className="spt-in spt-narrow">
        <Pic name="ev-diya" className="spt-crest" sizes="96px" />
        <Heading title={c.rsvp} lede={by ? fill(c.rsvpBy, { date: by.date }) : undefined} />
        <ReplyForm slug={p.live?.slug ?? null} events={p.data.events.map((e) => ({ id: e.id, name: tr(e.short, p.locale) || tr(e.name, p.locale) }))} deadline={p.data.rsvp.deadline} locale={p.locale} c={c} t={p.t} />
      </div>
    </Section>
  );
}

// ───────────────────────────── 14. contact ─────────────────────────────

export function SaptapadiContact(p: SectionProps) {
  if (!p.data.contacts.length) return null;
  return (
    <Section p={p} name="contact">
      <div className="spt-in">
        <Heading title={p.t.contact} />
        <ul className="spt-contacts" data-count={p.data.contacts.length}>
          {p.data.contacts.map((x, i) => {
            const role = tr(x.role, p.locale), digits = x.phone.replace(/[^\d+]/g, "");
            return (
              <li key={i} className="spt-tablet" data-rise="">
                <span className="spt-bead" aria-hidden><Phone /></span>
                <h3>{x.name}</h3>
                {role && <p>{role}</p>}
                <p className="spt-contact-links">
                  <a className="spt-pill" href={`tel:${digits}`} aria-label={`${p.t.call}: ${x.name}`}><Phone aria-hidden /> {p.t.call}</a>
                  <a className="spt-pill" href={`https://wa.me/${digits.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" aria-label={`${p.t.whatsapp}: ${x.name}`}><MessageCircle aria-hidden /> {p.t.whatsapp}</a>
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

/** The closing words and names under the night sky, the fire and a border of lamps below. */
export function SaptapadiClosing(p: SectionProps) {
  const c = saptapadiCopy(p.locale), { a, b } = couple(p), line = tr(p.data.closing, p.locale) || c.closing, tag = p.data.hashtag?.trim();
  return (
    <Section p={p} name="footer" className="spt-closing">
      <div className="spt-toran" aria-hidden />
      <div className="spt-in spt-narrow spt-center" data-rise="">
        <Lines text={line} className="spt-closing-line" />
        <Names fit={fitNames(a, b, p.config.typography)} and={c.and} />
        {tag && <p className="spt-tag">{tag}</p>}
      </div>
      <div className="spt-shore" aria-hidden>
        <Kalash />
        <div className="spt-pool" />
      </div>
      <p className="spt-made">{p.t.madeWith}</p>
    </Section>
  );
}
