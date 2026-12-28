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
import { Album, Coins, Drops, ReplyForm, Reveal } from "./chrome";
import { dateWords } from "./dates";
import { dateWidth, em, fitNames, fitPlace, fontFactors, scriptOf } from "./fit";
import { albumPhotos, Backdrop, Coin, Frame, Front, groundOf, hasContent, Lamp, Names, neighbours, photoUrl, Pic, StagePic, Strings, weddingPlace } from "./parts";
import { fill, meenakariCopy } from "./strings";

/** The couple in the order of the invitation: the groom first, unless the data says otherwise. */
function couple(p: SectionProps) {
  const groom = tr(p.data.groom.name, p.locale), bride = tr(p.data.bride.name, p.locale);
  const [a, b] = p.data.brideFirst ? [bride, groom] : [groom, bride];
  return { groom, bride, a, b };
}

/** On a dark page colour the ivory sections need light headings. */
function dusk(hex: string): boolean {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 120;
}

/** The width of a date or time for the size rules in meenakari.css, which keep it on one line. */
const widthOf = (text: string, p: SectionProps) => ({ "--fit": dateWidth(text, p.config.typography).toFixed(2) }) as CSSProperties;

/** Text that keeps the line breaks the family typed. */
const Lines = ({ text, className }: { text: string; className?: string }) => <p className={cn("mee-lines-kept", className)}>{text}</p>;

/** What the page needs once, brought by its first Meenakari section: rules for other fonts and dark colours, and on a Meenakari site music, share and toast. */
function Once({ p }: { p: SectionProps }) {
  const { a, b } = couple(p), rules = [fontFactors(p.config.typography), dusk(p.config.palette.bg) && ".w-site[data-template=meenakari]{background-image:var(--mee-veil),var(--mee-i-lattice);background-blend-mode:normal,soft-light}"].filter(Boolean).join("");
  return (
    <>
      {rules && <style>{rules}</style>}
      {p.config.base === "meenakari" && <Coins song={photoUrl(p.data.music?.url)} share={p.live ? { url: p.live.url, text: `${a} ${p.t.and} ${b}` } : null} t={p.t} />}
    </>
  );
}

/**
 * Ground, rail, hem and spacing of one section. Dark enamel starts with a pearl rail and ends in a cusped hem over the next section;
 * two ivory sections are parted by a lotus divider. The neighbours decide, so any order the admin chooses still meets cleanly.
 */
function Section({ p, name, id, className, children }: { p: SectionProps; name: SectionKey; id?: string; className?: string; children: ReactNode }) {
  const at = neighbours(p, name), ground = groundOf(name), dark = ground !== "ivory", dim = dusk(p.config.palette.bg);
  const divider = !dark && at.after === "ivory", hem = dark && at.after !== "garnet" && at.after !== "peacock" && at.after !== "none";
  return (
    <>
      <section id={id ?? name} className={cn("mee mee-section", `mee-${ground}`, !dark && dim && "mee-dusk", className)} data-before={at.before} data-after={at.after}>
        {dark && <div className="mee-rail" aria-hidden />}
        {children}
        {divider && <Pic name="divider" className="mee-divider" />}
        <Reveal />
      </section>
      {hem && <div className={cn("mee mee-ivory mee-hem", `mee-hem-${ground}`, dim && "mee-dusk")} aria-hidden />}
      {at.first && <Once p={p} />}
    </>
  );
}

function Heading({ title, lede, children }: { title: string; lede?: string; children?: ReactNode }) {
  return (
    <header className="mee-heading" data-rise="">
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

function Directions({ href, label, className = "mee-pill" }: { href: string | null; label: string; className?: string }) {
  if (!href) return null;
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      <MapPin aria-hidden /> {label}
    </a>
  );
}

// ───────────────────────────── 1. first screen ─────────────────────────────

/** The enamel doorway: names, date and place in the ivory chamber, peacocks and the lit lamp below. */
export function MeenakariHero(p: SectionProps) {
  const c = meenakariCopy(p.locale), { a, b } = couple(p), at = neighbours(p, "hero");
  const when = dateWords(p.data.date, p.locale), city = tr(p.data.city, p.locale), venue = p.data.venue?.name ?? "";
  const names = fitNames(a, b), place = fitPlace(venue, venue.toLowerCase().includes(city.toLowerCase()) ? "" : city, p.config.typography);
  return (
    <>
      <section id="hero" className={cn("mee mee-stage mee-hero", dusk(p.config.palette.bg) && "mee-dusk")}>
        <div className="mee-scene">
          <Backdrop />
          <div className="mee-chamber" />
          <div className="mee-words" style={{ "--rows": names.vars["--rows"], "--pw": place.width, "--gone": Number(!when) + Number(!place.text) || undefined } as CSSProperties}>
            <p className="mee-together">{p.t.withFamilies}</p>
            <Names fit={names} and={c.and} as="h1" />
            <Pic name="divider" className="mee-words-divider" eager />
            {when && <p className="mee-day" style={widthOf(when.full, p)}>{when.full}</p>}
            {place.text && <p className="mee-place">{place.text}</p>}
          </div>
          {(at.after === "garnet" || at.after === "peacock") && <div className={`mee-strip mee-${at.after}`} />}
          <Front />
          <Lamp />
        </div>
        <Reveal />
      </section>
      {at.first && <Once p={p} />}
    </>
  );
}

// ───────────────────────────── 2. prayer and invitation ─────────────────────────────

/** A three-strand necklace hangs from behind the belt; the prayer, the elders and the invitation stand below it. */
export function MeenakariInvitation(p: SectionProps) {
  const c = meenakariCopy(p.locale), { a, b } = couple(p), d = p.data;
  const prayer = d.blessing?.trim() ?? "", blessed = tr(d.blessedBy, p.locale), elders = tr(d.grandparents, p.locale);
  const text = tr(d.invitation, p.locale) || (p.config.sections.some((s) => s.key === "welcome" && s.enabled) ? "" : tr(d.welcome, p.locale)) || fill(c.invite, { a, b });
  return (
    <Section p={p} name="invitation" className="mee-invitation">
      <div className="mee-haar-box" aria-hidden>
        <Pic name="haar" sizes="min(100vw, 560px)" className="mee-haar" />
      </div>
      <div className="mee-in mee-prayer">
        {prayer && <Lines text={prayer} className={`mee-shloka mee-shloka-${scriptOf(prayer)}`} />}
        {blessed && <Lines text={blessed} className="mee-blessed" />}
        {elders && (
          <div data-rise="">
            <p>{c.elders}</p>
            <Lines text={elders} className="mee-elders" />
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
export function MeenakariWelcome(p: SectionProps) {
  const text = tr(p.data.welcome, p.locale);
  if (!text) return null;
  return (
    <Section p={p} name="welcome">
      <div className="mee-in mee-narrow mee-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- static line drawing */}
        <img src="/templates/meenakari/lotus.svg" alt="" width={200} height={122} className="mee-lotus" loading="lazy" />
        <Heading title={p.t.welcome} />
        <div data-rise="">
          <Lines text={text} className="mee-large-text" />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 3. bride and groom ─────────────────────────────

/** Two pendant frames: a lotus crest for her, a peacock feather for him. */
export function MeenakariCouple(p: SectionProps) {
  const c = meenakariCopy(p.locale);
  const person = (who: "bride" | "groom") => {
    const x = p.data[who], name = tr(x.name, p.locale), parents = tr(x.parents, p.locale), bio = tr(x.bio, p.locale), photo = photoUrl(x.photo), script = scriptOf(name);
    const first = Array.from(new Intl.Segmenter(p.locale).segment(name.trim()), (s) => s.segment)[0] ?? "";
    return (
      <figure className="mee-person" data-rise="">
        <Frame kind={who} photo={photo} alt={name} treatment={photoTreatment(p.data, photo, "original")} letter={{ text: first, script }} sizes="(max-width: 699px) 194px, 270px" />
        <figcaption>
          <h3 className="mee-name" data-script={script} style={{ "--fit": Math.max(1, ...name.split(/\s+/).map(em)).toFixed(2) } as CSSProperties}>{name}</h3>
          {parents && (
            <>
              <p className="mee-relation">{who === "bride" ? p.t.daughterOf : p.t.sonOf}</p>
              <Lines text={parents} className="mee-parents" />
            </>
          )}
        </figcaption>
        {bio && <Lines text={bio} className="mee-bio" />}
      </figure>
    );
  };
  const order = p.data.brideFirst ? (["bride", "groom"] as const) : (["groom", "bride"] as const);
  return (
    <Section p={p} name="couple">
      <div className="mee-in">
        <Heading title={c.couple} />
        <div className="mee-couple">
          {person(order[0])}
          <span className="mee-and" data-script={scriptOf(c.and)} aria-hidden>{c.and}</span>
          {person(order[1])}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 4. date and countdown ─────────────────────────────

/** The date on an armlet of three plates, the days left in four drops on a pearl swag. */
export function MeenakariDate(p: SectionProps) {
  const target = weddingMoment(p.data);
  if (!target) return null;
  const c = meenakariCopy(p.locale), { a, b } = couple(p);
  const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt), timed = !!ceremony;
  const when = dateWords(timed ? target : p.data.date, p.locale);
  if (!when) return null;
  const place = weddingPlace(p.data), title = fill(c.weddingOf, { a, b });
  const fit = (text: string) => widthOf(text, p);
  return (
    <Section p={p} name="countdown">
      <div className="mee-in">
        <Heading title={p.t.saveTheDate} lede={when.time ? fill(c.begins, { time: when.time }) : undefined} />
        <div className="mee-date">
          <div className="mee-armlet" data-rise="">
            <p className="sr-only">{when.full}</p>
            <div className="mee-plate mee-plate-l" aria-hidden>
              <Pic name="armlet" sizes="(max-width: 699px) 100vw, 507px" />
              <span style={fit(when.weekday)}>{when.weekday}{when.time && <small style={fit(when.time)}>{when.time}</small>}</span>
            </div>
            <div className="mee-plate mee-plate-r" aria-hidden>
              <Pic name="armlet" sizes="(max-width: 699px) 100vw, 507px" />
              <span style={fit(when.month)}>{when.month}<small>{when.year}</small></span>
            </div>
            <div className="mee-plate mee-plate-c" aria-hidden>
              <Pic name="armlet" sizes="(max-width: 699px) 100vw, 507px" />
              <b>{when.day}</b>
            </div>
          </div>
          <Drops target={target} labels={c.units} married={p.t.married} locale={p.locale} />
        </div>
        <div className="mee-calendar">
          <CalendarButton label={c.calendar} ready={c.calendarDone} title={title} start={timed ? target : `${p.data.date}T09:00:00+05:30`} end={ceremony?.endsAt} location={[place?.name, place?.address].filter(Boolean).join(", ")} description={p.live?.url ?? title} />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 5. celebrations ─────────────────────────────

const PICTURE: Record<string, ArtName> = { haldi: "event-haldi", mehndi: "event-mehndi", garba: "event-dandiya", sangeet: "event-dhol", ceremony: "event-mandap", reception: "event-varmala" };
/** Events the family named themselves get the picture their name asks for, otherwise a diya on a lotus. */
const BY_NAME: [RegExp, ArtName][] = [
  [/haldi|pithi|turmeric|પીઠી|हल्दी|पीठी/i, "event-haldi"],
  [/me[hn]+[ea]*n?di|henna|મહેંદી|મેંદી|मेहंदी|मेंहदी/i, "event-mehndi"],
  [/garba|dandiya|raas|ગરબા|રાસ|गरबा|डांडिया/i, "event-dandiya"],
  [/sangeet|music|dance|baraat|\bjaan\b|dhol|cocktail|સંગીત|જાન|संगीत|बारात/i, "event-dhol"],
  [/wedding|vivah|lagna?|phera|hasta|લગ્ન|વિવાહ|ફેરા|विवाह|फेरे|शादी/i, "event-mandap"],
  [/reception|engagement|sagai|ring|varmala|jaimala|સગાઈ|રિસેપ્શન|सगाई|रिसेप्शन/i, "event-varmala"],
];
const pictureOf = (e: WeddingEventData): ArtName => PICTURE[e.kind] ?? BY_NAME.find(([re]) => re.test(`${e.name.en ?? ""} ${e.name.gu ?? ""} ${e.name.hi ?? ""}`))?.[1] ?? "event-diya";

/** Rows of at most five tiles, as even as possible. */
function rows<T>(list: T[]): T[][] {
  const n = Math.ceil(list.length / 5), out: T[][] = [];
  for (let i = 0, left = list.length; i < n; i++) { const k = Math.ceil(left / (n - i)); out.push(list.slice(list.length - left, list.length - left + k)); left -= k; }
  return out;
}
const GAP = [0, 0, 340, 300, 260, 232];

/** One enamel tile per celebration: a list on phones, tiles hanging from a pearl swag on wide screens. */
export function MeenakariCelebrations(p: SectionProps) {
  if (!hasContent("timeline", p.data)) return null;
  const c = meenakariCopy(p.locale);
  const card = (e: WeddingEventData, i: number, count: number) => {
    const when = dateWords(e.startsAt, p.locale), photo = photoUrl(e.image), where = [e.venue, e.address].filter(Boolean).join(", ");
    const tagline = tr(e.tagline, p.locale), note = tr(e.description, p.locale), brief = note.length <= 90, program = e.program ?? [];
    const q = Math.abs((i - (count - 1) / 2) * GAP[count]) / 596;
    return (
      <li key={e.id} className="mee-event" style={{ "--drop": Math.round(12 + 74 * (1 - q ** 2.15)), "--gap": GAP[count] || 300 } as CSSProperties} data-rise="">
        <span className="mee-tile" data-swing="" aria-hidden>
          {photo ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- the family's own photo */}
              <img src={photo} alt="" className="mee-tile-photo" loading="lazy" decoding="async" data-treatment={photoTreatment(p.data, photo, "original")} />
              <Pic name="event-frame" sizes="(max-width: 1079px) 132px, 176px" />
            </>
          ) : (
            <Pic name={pictureOf(e)} sizes="(max-width: 1079px) 132px, 176px" />
          )}
        </span>
        <div className="mee-event-text">
          <h3>{tr(e.name, p.locale)}</h3>
          {when && <p className="mee-when">{[when.short, when.time].filter(Boolean).join(", ")}</p>}
          {where && <p>{where}</p>}
          {e.dressCode?.trim() && <p className="mee-aside">{fill(c.dress, { x: e.dressCode.trim() })}</p>}
          {tagline && <p className="mee-aside">{tagline}</p>}
          {note && brief && <p className="mee-aside">{note}</p>}
          <Directions href={mapLink(e.venue, e.address, e.mapsUrl)} label={c.directions} />
          {((note && !brief) || program.length > 0) && (
            <details className="mee-more">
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
      <Heading title={c.events} lede={p.data.events.length > 1 ? c.eventsLede : undefined} />
      <div className="mee-events" data-count={p.data.events.length}>
        {rows(p.data.events).map((row, r) => (
          <ol key={r} className="mee-row">
            <li className="mee-row-swag" aria-hidden role="presentation">
              <Pic name="swag-d" sizes="(max-width: 1079px) 1px, 1200px" />
            </li>
            {row.map((e, i) => card(e, i, row.length))}
          </ol>
        ))}
      </div>
    </Section>
  );
}

// ───────────────────────────── 6. rituals ─────────────────────────────

export function MeenakariRituals(p: SectionProps) {
  const list = p.data.rituals ?? [];
  if (!list.length) return null;
  const c = meenakariCopy(p.locale);
  const item = (r: (typeof list)[number], i: number) => {
    const title = tr(r.title, p.locale), native = r.native?.trim() ?? "";
    return (
      <li key={i} data-rise="">
        <Coin kind="garnet">{localDigits(String(i + 1), p.locale)}</Coin>
        <div>
          <h3>{title}</h3>
          {native && native !== title && scriptOf(title) === "en" && <p className="mee-native" data-script={scriptOf(native)}>{native}</p>}
          <Lines text={tr(r.text, p.locale)} />
        </div>
      </li>
    );
  };
  return (
    <Section p={p} name="rituals">
      <div className="mee-in">
        <Heading title={p.t.ritualsTitle} lede={p.t.ritualsLede} />
        <ol className="mee-coins mee-two">{list.slice(0, 6).map(item)}</ol>
        {list.length > 6 && (
          <details className="mee-all">
            <summary className="mee-pill">{c.showAll}</summary>
            <ol className="mee-coins mee-two" start={7}>{list.slice(6).map((r, i) => item(r, i + 6))}</ol>
          </details>
        )}
      </div>
    </Section>
  );
}

// ───────────────────────────── 7. story ─────────────────────────────

/** Milestones hang on a pearl line, each marked by a stone. A single text stands beside a large frame. */
export function MeenakariStory(p: SectionProps) {
  if (!hasContent("story", p.data)) return null;
  const steps = p.data.storyMilestones ?? [], text = tr(p.data.story, p.locale);
  const photo = photoUrl(p.data.storyPhoto) ?? albumPhotos(p.data)[0]?.url ?? null;
  const show = (u: string) => photoTreatment(p.data, u, "original");
  return (
    <Section p={p} name="story">
      <div className="mee-in">
        <Heading title={p.t.ourStory} lede={steps.length && text ? text : undefined} />
        {steps.length ? (
          <ol className="mee-line">
            {steps.map((s, i) => {
              const photos = s.photos.map(photoUrl).filter((u): u is string => !!u).slice(0, 2), label = tr(s.label, p.locale), title = tr(s.title, p.locale);
              return (
                <li key={i} data-rise="">
                  <i className={i % 2 ? "mee-stone mee-stone-emerald" : "mee-stone"} aria-hidden />
                  <div>
                    {label && <p className="mee-when">{localDigits(label, p.locale)}</p>}
                    {title && <h3>{title}</h3>}
                    <Lines text={tr(s.text, p.locale)} />
                    {photos.length > 0 && <div className="mee-step-photos">{photos.map((u) => <Frame key={u} kind="small" photo={u} alt={title} treatment={show(u)} />)}</div>}
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          <div className={photo ? "mee-tale" : "mee-narrow mee-center"} data-rise="">
            {photo && <Frame kind="large" photo={photo} treatment={show(photo)} sizes="(max-width: 767px) 280px, 364px" />}
            <Lines text={text} className="mee-large-text" />
          </div>
        )}
      </div>
    </Section>
  );
}

// ───────────────────────────── 8. gallery ─────────────────────────────

export function MeenakariGallery(p: SectionProps) {
  const photos = albumPhotos(p.data);
  if (!photos.length) return null;
  const c = meenakariCopy(p.locale);
  return (
    <Section p={p} name="gallery">
      <Heading title={c.gallery} lede={c.galleryLede} />
      <Album photos={photos.map((x) => ({ ...x, treatment: photoTreatment(p.data, x.url, "original") }))} t={p.t} />
    </Section>
  );
}

// ───────────────────────────── 9. venue ─────────────────────────────

export function MeenakariVenue(p: SectionProps) {
  const place = weddingPlace(p.data);
  if (!place) return null;
  const c = meenakariCopy(p.locale), name = place.name ?? tr(p.data.city, p.locale), when = dateWords(weddingMoment(p.data), p.locale);
  return (
    <Section p={p} name="venue">
      <div className="mee-in mee-venue">
        <div>
          <Heading title={p.t.venue} />
          <div data-rise="">
            <h3>{name || place.address}</h3>
            {name && place.address && <Lines text={place.address} />}
            {when && <p className="mee-when">{when.full}</p>}
            <Directions href={mapLink(place.name, place.address, place.mapsUrl)} label={p.t.directions} className="mee-btn" />
          </div>
        </div>
        <div className="mee-jharokha" data-rise="">
          <MapEmbed query={[place.name, place.address].filter(Boolean).join(", ")} button={c.map} title={`${p.t.venue}: ${name || place.address}`} className="mee-map" />
          <Pic name="jharokha" sizes="(max-width: 899px) 340px, 460px" className="mee-jharokha-art" />
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 10. travel ─────────────────────────────

const ICONS: Record<TravelIcon, typeof Plane> = { plane: Plane, train: TrainFront, car: Car, hotel: Hotel, weather: CloudSun, info: Info };

export function MeenakariTravel(p: SectionProps) {
  const list = p.data.travel ?? [];
  if (!list.length) return null;
  return (
    <Section p={p} name="travel">
      <div className="mee-in">
        <Heading title={p.t.travelTitle} lede={p.t.travelLede} />
        <ul className="mee-coins mee-two">
          {list.map((x, i) => {
            const Icon = ICONS[x.icon] ?? Info;
            return (
              <li key={i} data-rise="">
                <Coin kind="peacock"><Icon /></Coin>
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

/** Each colour is a stone in a gold setting. */
export function MeenakariDress(p: SectionProps) {
  const list = p.data.events.filter((e) => e.dressCode?.trim() || e.colors?.length);
  if (!list.length) return null;
  return (
    <Section p={p} name="dresscode">
      <div className="mee-in">
        <Heading title={p.t.dressTitle} lede={meenakariCopy(p.locale).dressLede} />
        <ul className="mee-dress">
          {list.map((e) => (
            <li key={e.id} data-rise="">
              <h3>{tr(e.name, p.locale)}</h3>
              {e.dressCode?.trim() && <p>{e.dressCode.trim()}</p>}
              {!!e.colors?.length && (
                <ul className="mee-colours">
                  {e.colors.map((x, i) => (
                    <li key={i}>
                      <span className="mee-set-stone" style={{ "--stone": x.hex } as CSSProperties} aria-hidden>
                        <Pic name="setting" />
                      </span>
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

export function MeenakariFamily(p: SectionProps) {
  const groups = p.data.families.filter((f) => f.members.length > 0);
  if (!groups.length) return null;
  return (
    <Section p={p} name="family">
      <div className="mee-in">
        <Heading title={p.t.family} />
        <div className="mee-families" data-count={groups.length}>
          {groups.map((f, i) => {
            const title = tr(f.title, p.locale), photo = photoUrl(f.photo);
            return (
              <div key={i} data-rise="">
                {photo && <Frame kind="large" photo={photo} alt={title} treatment={photoTreatment(p.data, photo, "original")} sizes="280px" />}
                {title && <h3>{title}</h3>}
                <Pic name="swag" className="mee-swag" />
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

export function MeenakariReply(p: SectionProps) {
  if (!p.data.rsvp.enabled) return null;
  const c = meenakariCopy(p.locale), by = dateWords(p.data.rsvp.deadline, p.locale);
  return (
    <Section p={p} name="rsvp" className="mee-reply">
      <div className="mee-in mee-narrow">
        <Pic name="medallion" className="mee-medallion" />
        <Heading title={c.rsvp} lede={by ? fill(c.rsvpBy, { date: by.date }) : undefined} />
        <ReplyForm slug={p.live?.slug ?? null} events={p.data.events.map((e) => ({ id: e.id, name: tr(e.short, p.locale) || tr(e.name, p.locale) }))} deadline={p.data.rsvp.deadline} locale={p.locale} c={c} t={p.t} />
      </div>
    </Section>
  );
}

// ───────────────────────────── 14. contact ─────────────────────────────

export function MeenakariContact(p: SectionProps) {
  if (!p.data.contacts.length) return null;
  return (
    <Section p={p} name="contact">
      <div className="mee-in">
        <Heading title={p.t.contact} />
        <ul className="mee-contacts" data-count={p.data.contacts.length}>
          {p.data.contacts.map((x, i) => {
            const role = tr(x.role, p.locale), digits = x.phone.replace(/[^\d+]/g, "");
            return (
              <li key={i} data-rise="">
                <Coin kind="gold"><Phone /></Coin>
                <h3>{x.name}</h3>
                {role && <p>{role}</p>}
                <p className="mee-contact-links">
                  <a className="mee-pill" href={`tel:${digits}`} aria-label={`${p.t.call}: ${x.name}`}><Phone aria-hidden /> {p.t.call}</a>
                  <a className="mee-pill" href={`https://wa.me/${digits.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" aria-label={`${p.t.whatsapp}: ${x.name}`}><MessageCircle aria-hidden /> {p.t.whatsapp}</a>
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

/** The veil returns, parted: pearl strings above, the peacocks and the lit lamp below. */
export function MeenakariClosing(p: SectionProps) {
  const c = meenakariCopy(p.locale), { a, b } = couple(p), line = tr(p.data.closing, p.locale) || c.closing, tag = p.data.hashtag?.trim();
  return (
    <Section p={p} name="footer" className="mee-closing">
      <Strings />
      <div className="mee-farewell">
        <div data-rise="">
          <Lines text={line} className="mee-closing-line" />
          <Names fit={fitNames(a, b)} and={c.and} />
          {tag && <p className="mee-tag">{tag}</p>}
        </div>
      </div>
      <div className="mee-closing-scene" aria-hidden>
        <div className="mee-belt mee-belt-peacock" />
        <StagePic upright="figures-m" wide="figures-d" className="mee-birds" sizes="100vw" wideSizes="1016px" lazy />
        <Lamp />
      </div>
      <p className="mee-made">{p.t.madeWith}</p>
    </Section>
  );
}
