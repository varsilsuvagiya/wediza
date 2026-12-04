/* Static print port of sections.tsx (generated once): responsive/viewport units resolved to the 559 px page the website shows on a phone. */
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  eventDateParts,
  longDate,
  photoTreatment,
  safeUrl,
  tr,
} from "../../engine/style";
import type { Person, WeddingEventData } from "../../engine/types";
import { kankotriStrings } from "../../kankotri/strings";
import type { SectionProps } from "../shared";
import {
  Label,
  Leaf,
  Monogram,
  OliveBranch,
  Photo,
  Ribbon,
  Silk,
  SprigDivider,
} from "./art";
import { SageCountdown } from "./countdown";
import { SageGalleryGrid } from "./gallery";
import { dotDate, fit, initial, sageStrings, two } from "./strings";

/**
 * "Sage & Silk — The Quiet Elegance" section designs (minimal-004). Identity from material, not
 * ornament: ivory silk, handmade paper, linen mats, a narrow sage satin ribbon, embossed initials,
 * one-weight olive linework, Cormorant Garamond with Manrope metadata. Mostly ivory and linen;
 * sage surfaces only for the hero ribbon, every third event card and the closing.
 */

export const names = (p: SectionProps) => ({
  groom: tr(p.data.groom.name, p.locale),
  bride: tr(p.data.bride.name, p.locale),
});
const big = (name: string, max: string): CSSProperties => ({
  fontSize: `calc(${max} * ${fit(name)} * var(--w-scale))`,
});

type Tone = "ivory" | "linen" | "sage";

export function Section({
  id,
  children,
  className,
  tone = "ivory",
  inner = "max-w-6xl",
}: {
  id: string;
  children: ReactNode;
  className?: string;
  tone?: Tone;
  inner?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "wzs-root relative overflow-hidden px-5 py-24",
        tone === "ivory" && "wzs-ivory",
        tone === "linen" && "wzs-linen",
        tone === "sage" && "wzs-sagebg",
        className,
      )}
    >
      <div className={cn("relative mx-auto", inner)}>{children}</div>
    </section>
  );
}

export function Title({
  n,
  title,
  align = "center",
  className,
}: {
  n: string;
  title: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "text-center", className)}>
      <Label>
        <span className="text-[var(--wzs-gold)]" aria-hidden>
          {n}
        </span>
        <span
          aria-hidden
          className="mx-3 inline-block h-px w-6 bg-[var(--wzs-champagne)] align-middle"
        />
        <span className="sr-only">{n} </span>
        {title}
      </Label>
      <h2 className="w-display wzs-heading wzs-break mt-5 text-[calc(clamp(2.3rem,27.95px,4rem)*var(--w-scale))] leading-[1.08]">
        {title}
      </h2>
    </div>
  );
}

// ───────────────────────────── 01 The Silk Invitation ─────────────────────────────

export function SageHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = sageStrings[p.locale];
  const city = tr(p.data.city, p.locale);
  const welcome = tr(p.data.welcome, p.locale);
  return (
    <header
      id="hero"
      className="wzs-root wzs-ivory relative flex min-h-[var(--kh)] items-center justify-center overflow-hidden px-4 py-16"
    >
      <Silk eager />
      {/* ribbon passing behind the card: a top band on phones, vertical at the card's left on desktop */}
      <Ribbon className="absolute inset-x-0 top-[11%] h-7" />
      <div
        className="pointer-events-none absolute inset-y-0 left-[calc(50%-min(21rem,223.60px)+2.5rem)] hidden w-8"
        aria-hidden
      >
        <Ribbon
          vertical
          className="absolute top-1/2 left-1/2 h-8 w-[var(--kh)] -translate-x-1/2 -translate-y-1/2 rotate-90"
        />
      </div>

      <div className="wzs-paper wzs-card relative w-full max-w-[min(42rem,491.92px)] px-6 py-14 text-center">
        <div
          className="wzs-hairframe pointer-events-none absolute inset-3"
          aria-hidden
        />
        <OliveBranch className="absolute -top-2 -right-4 w-36 rotate-[8deg]" />
        <OliveBranch
          flip
          className="absolute -bottom-3 -left-4 w-28 rotate-[188deg] opacity-80"
        />
        <Monogram a={initial(bride)} b={initial(groom)} className="w-24" />
        <Label className="mt-8">{s.invitation}</Label>
        <h1 className="w-display wzs-break mt-6 leading-[1.02] font-light text-[var(--wzs-charcoal)]">
          <span
            className="block"
            style={big(bride, "clamp(2.6rem,44.72px,5.2rem)")}
          >
            {bride}
          </span>
          <span className="w-display my-1 block text-[calc(clamp(1.4rem,16.77px,2rem)*var(--w-scale))] text-[var(--wzs-gold)] italic">
            &amp;
          </span>
          <span
            className="block"
            style={big(groom, "clamp(2.6rem,44.72px,5.2rem)")}
          >
            {groom}
          </span>
        </h1>
        {p.data.date && (
          <div className="mt-8">
            <span
              className="w-display wzs-num block text-[calc(1.5rem*var(--w-scale))] tracking-[0.12em] text-[var(--wzs-deep-text)]"
              aria-hidden
            >
              {dotDate(p.data.date)}
            </span>
            <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
            {city && <Label className="mt-2">{city}</Label>}
          </div>
        )}
        <SprigDivider className="mt-8" />
        <p className="w-body wzs-break mx-auto mt-6 max-w-md text-[0.95rem] leading-[1.8] text-[var(--wzs-soft)]">
          {welcome || s.together}
        </p>
      </div>
    </header>
  );
}

// ───────────────────────────── 02 A Beautiful Beginning ─────────────────────────────

export function Portrait({
  p,
  person,
  name,
  who,
  of,
  low,
}: {
  p: SectionProps;
  person: Person;
  name: string;
  who: string;
  of: string;
  low?: boolean;
}) {
  const bio = tr(person.bio, p.locale);
  const parents = tr(person.parents, p.locale);
  return (
    <article className={cn("min-w-0", low && "")}>
      <div className="wzs-linen p-3">
        <Photo
          data={p.data}
          src={person.photo}
          alt={name}
          className="aspect-[4/3]"
          fallback={
            <span className="w-display wzs-emboss text-[5rem]" aria-hidden>
              {initial(name)}
            </span>
          }
        />
      </div>
      <Label className="mt-6">{who}</Label>
      <h3
        className="w-display wzs-heading wzs-break mt-2 leading-[1.05]"
        style={big(name, "clamp(2.2rem,24.60px,3.4rem)")}
      >
        {name}
      </h3>
      {bio && (
        <p className="w-body wzs-break mt-4 max-w-md leading-[1.8] text-[var(--wzs-soft)]">
          {bio}
        </p>
      )}
      {parents && (
        <div className="mt-5 border-t border-[var(--wzs-stone)] pt-4">
          <Label>{of}</Label>
          <p className="w-display wzs-break mt-1 text-xl">{parents}</p>
        </div>
      )}
    </article>
  );
}

export function SageCouple(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = sageStrings[p.locale];
  return (
    <Section id="couple">
      <Title n="02" title={s.beginning} />
      <div className="mx-auto mt-16 grid max-w-5xl gap-16">
        <Portrait
          p={p}
          person={p.data.bride}
          name={bride}
          who={s.bride}
          of={s.daughterOf}
        />
        <Portrait
          p={p}
          person={p.data.groom}
          name={groom}
          who={s.groom}
          of={s.sonOf}
          low
        />
      </div>
    </Section>
  );
}

// ───────────────────────────── 03 Our Story ─────────────────────────────

export function SageStory(p: SectionProps) {
  const story = tr(p.data.story, p.locale);
  const ms = p.data.storyMilestones ?? [];
  if (!story && ms.length === 0) return null;
  const s = sageStrings[p.locale];
  return (
    <Section id="story" tone="linen" inner="max-w-4xl">
      <Title n="03" title={s.story} />
      {story && (
        <p className="w-display wzs-break mx-auto mt-8 max-w-2xl text-center text-[calc(clamp(1.2rem,12.30px,1.5rem)*var(--w-scale))] leading-[1.7] italic">
          {story}
        </p>
      )}
      {ms.length > 0 && (
        <ol className="relative mt-16">
          <span
            className="absolute top-0 bottom-0 left-[0.6rem] w-px bg-[var(--wzs-stone)]"
            aria-hidden
          />
          {ms.map((m, i) => {
            const label = tr(m.label, p.locale);
            const text = tr(m.text, p.locale);
            const right = i % 2 === 1;
            return (
              <li key={i} className="relative grid gap-2 pb-14 pl-10 last:pb-0">
                <Leaf
                  className={cn(
                    "absolute top-1 left-0 size-5 bg-[var(--wzs-linen)]",
                    right && "",
                  )}
                />
                <div className={cn("min-w-0", right && " ")}>
                  <span
                    className="w-display wzs-num block text-[calc(2.6rem*var(--w-scale))] leading-none text-[var(--wzs-gold)]"
                    aria-hidden
                  >
                    {two(i + 1)}
                  </span>
                  {label && <Label className="mt-2">{label}</Label>}
                </div>
                <div className={cn("min-w-0", right && " ")}>
                  <h3 className="w-display wzs-heading wzs-break text-[calc(clamp(1.5rem,14.53px,2rem)*var(--w-scale))] leading-[1.15]">
                    {tr(m.title, p.locale)}
                  </h3>
                  {text && (
                    <p className="w-body wzs-break mt-2 leading-[1.8] text-[var(--wzs-soft)]">
                      {text}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Section>
  );
}

// ───────────────────────────── 04 The Countdown ─────────────────────────────

export function SageCountdownSection(p: SectionProps) {
  if (!p.data.date) return null;
  const s = sageStrings[p.locale];
  const ceremony = p.data.events.find(
    (e) => e.kind === "ceremony" && e.startsAt,
  );
  const target = ceremony?.startsAt ?? `${p.data.date}T00:00:00+05:30`;
  return (
    <Section id="countdown" inner="max-w-4xl" className="text-center">
      <Title n="04" title={s.countdown} />
      <p className="w-display wzs-break mt-3 text-xl text-[var(--wzs-soft)] italic">
        {s.until}
      </p>
      <div className="mt-14">
        <SageCountdown
          target={target}
          labels={{
            days: p.t.days,
            hours: p.t.hours,
            minutes: p.t.minutes,
            seconds: p.t.seconds,
            married: p.t.married,
          }}
        />
      </div>
      <SprigDivider className="mt-14" />
      <p className="mt-6">
        <span
          className="w-display wzs-num text-xl tracking-[0.12em]"
          aria-hidden
        >
          {dotDate(p.data.date)}
        </span>
        <span className="sr-only">{longDate(p.data.date, p.locale)}</span>
      </p>
    </Section>
  );
}

// ───────────────────────────── 05 The Celebrations ─────────────────────────────

export function EventCard({
  e,
  p,
  i,
}: {
  e: WeddingEventData;
  p: SectionProps;
  i: number;
}) {
  const s = sageStrings[p.locale];
  const d = eventDateParts(e.startsAt, p.locale);
  const end = eventDateParts(e.endsAt, p.locale);
  const desc = tr(e.description, p.locale);
  const tagline = tr(e.tagline, p.locale);
  const sage = i % 3 === 2;
  const flip = i % 2 === 1;
  const name = tr(e.name, p.locale);
  return (
    <article
      className={cn(
        "wzs-card grid overflow-hidden",
        sage ? "wzs-sagebg" : "wzs-paper",
      )}
    >
      <Photo
        data={p.data}
        src={e.image}
        alt={name}
        className={cn("aspect-[2/1]", flip && "")}
        fallback={
          <OliveBranch className="w-1/2 max-w-48" draw={false} flip={flip} />
        }
      />
      <div className={cn("min-w-0 p-7", flip && "")}>
        <Label>
          <span aria-hidden className={sage ? "" : "text-[var(--wzs-gold)]"}>
            {two(i + 1)}
          </span>
          {tagline && <span> · {tagline}</span>}
        </Label>
        <h3 className="w-display wzs-heading wzs-break mt-3 text-[calc(clamp(2rem,20.12px,2.9rem)*var(--w-scale))] leading-[1.05]">
          {name}
        </h3>
        {desc && (
          <p
            className={cn(
              "w-body wzs-break mt-4 leading-[1.8]",
              sage ? "text-[#eef1ea]" : "text-[var(--wzs-soft)]",
            )}
          >
            {desc}
          </p>
        )}
        <dl
          className={cn(
            "mt-7 grid gap-x-6 gap-y-5 border-t pt-6",
            sage ? "border-white/25" : "border-[var(--wzs-stone)]",
          )}
        >
          {d && (
            <div className="min-w-0">
              <dt>
                <Label>{s.date}</Label>
              </dt>
              <dd className="w-body wzs-break mt-1">
                {d.weekday}, {d.date}
              </dd>
            </div>
          )}
          {d && (
            <div className="min-w-0">
              <dt>
                <Label>{s.time}</Label>
              </dt>
              <dd className="w-body mt-1">
                <span className="whitespace-nowrap">{d.time}</span>
                {end && (
                  <>
                    {" – "}
                    <span className="whitespace-nowrap">{end.time}</span>
                  </>
                )}
              </dd>
            </div>
          )}
          {e.venue && (
            <div className="min-w-0">
              <dt>
                <Label>{s.venue}</Label>
              </dt>
              <dd className="w-body wzs-break mt-1">
                {e.venue}
                {e.address && (
                  <span
                    className={cn(
                      "block text-sm",
                      sage ? "text-[#e3e8de]" : "text-[var(--wzs-soft)]",
                    )}
                  >
                    {e.address}
                  </span>
                )}
              </dd>
            </div>
          )}
          {e.dressCode && (
            <div className="min-w-0">
              <dt>
                <Label>{s.dressCode}</Label>
              </dt>
              <dd className="w-body wzs-break mt-1">{e.dressCode}</dd>
            </div>
          )}
        </dl>
        {(e.program?.length ?? 0) > 0 && (
          <ul className="mt-6">
            {e.program!.map((it, j) => (
              <li
                key={j}
                className={cn(
                  "w-body wzs-break flex gap-4 border-t py-2 text-sm",
                  sage ? "border-white/20" : "border-[var(--wzs-stone)]/70",
                )}
              >
                <span className="w-20 flex-none font-semibold">{it.time}</span>
                <span>{tr(it.title, p.locale)}</span>
              </li>
            ))}
          </ul>
        )}
        
      </div>
    </article>
  );
}

export function SageTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  const s = sageStrings[p.locale];
  return (
    <Section id="timeline" tone="linen">
      <Title n="05" title={s.celebrations} />
      <div className="mt-16 space-y-10">
        {p.data.events.map((e, i) => (
          <EventCard key={e.id} e={e} p={p} i={i} />
        ))}
      </div>
    </Section>
  );
}

// ───────────────────────────── 06 The Gathering Place ─────────────────────────────

export function SageVenue(p: SectionProps & { mapQr?: ReactNode }) {
  const v = p.data.venue;
  if (!v?.name) return null;
  const s = sageStrings[p.locale];
  const first =
    p.data.events.find((e) => e.kind === "ceremony" && e.startsAt) ??
    p.data.events.find((e) => e.startsAt);
  const d = eventDateParts(first?.startsAt ?? null, p.locale);
  const photo =
    p.data.events.find((e) => e.kind === "ceremony")?.image ?? p.data.heroImage;
  return (
    <Section id="venue">
      <Title n="06" title={s.gathering} />
      <div className="relative mt-16 grid">
        <div className="wzs-linen p-3">
          <Photo
            data={p.data}
            src={photo}
            alt={v.name}
            className="aspect-[2/1]"
          />
        </div>
        <div className="wzs-paper wzs-card relative z-10 mx-4 -mt-20 min-w-0 p-7">
          <div
            className="wzs-hairframe pointer-events-none absolute inset-2.5"
            aria-hidden
          />
          <h3 className="w-display wzs-heading wzs-break text-[calc(clamp(1.9rem,19.01px,2.6rem)*var(--w-scale))] leading-[1.1]">
            {v.name}
          </h3>
          {v.address && (
            <p className="w-body wzs-break mt-4 leading-[1.8] text-[var(--wzs-soft)]">
              {v.address}
            </p>
          )}
          {d && (
            <dl className="mt-6 grid gap-4 border-t border-[var(--wzs-stone)] pt-5">
              <div className="min-w-0">
                <dt>
                  <Label>{s.date}</Label>
                </dt>
                <dd className="w-body wzs-break mt-1">
                  {d.weekday}, {d.date}
                </dd>
              </div>
              <div className="min-w-0">
                <dt>
                  <Label>{s.time}</Label>
                </dt>
                <dd className="w-body mt-1 whitespace-nowrap">{d.time}</dd>
              </div>
            </dl>
          )}
          {p.mapQr ?? null}
        </div>
      </div>
    </Section>
  );
}

// ───────────────────────────── 07 Moments We Keep ─────────────────────────────

export function SageGallery(p: SectionProps) {
  const photos = p.data.gallery
    .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
    .filter((g): g is { src: string; alt: string } => !!g.src)
    .slice(0, 14)
    .map((g) => ({
      ...g,
      treatment: photoTreatment(p.data, g.src, "original"),
    }));
  if (photos.length === 0) return null;
  const s = sageStrings[p.locale];
  return (
    <Section id="gallery">
      <Title n="07" title={s.moments} />
      <div className="mt-16">
        <SageGalleryGrid
          photos={photos}
          labels={{
            open: p.t.openPhoto,
            close: p.t.closePhoto,
            prev: p.t.prevPhoto,
            next: p.t.nextPhoto,
            of: p.t.photoOf,
          }}
        />
      </div>
    </Section>
  );
}

// ───────────────────────────── 08 With Love & Blessings ─────────────────────────────

export function SageFamily(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = sageStrings[p.locale];
  const k = kankotriStrings[p.locale];
  const text =
    tr(p.data.invitation, p.locale) ||
    k.defaultInvitation.replace("{groom}", groom).replace("{bride}", bride);
  const cols = [
    { label: s.brideFamily, parents: tr(p.data.bride.parents, p.locale) },
    { label: s.groomFamily, parents: tr(p.data.groom.parents, p.locale) },
  ].filter((c) => c.parents);
  const fams = p.data.families;
  return (
    <Section id="family" tone="linen" inner="max-w-3xl">
      <div className="wzs-paper wzs-deckle wzs-card relative px-6 py-16 text-center">
        <OliveBranch className="mx-auto w-32" />
        <Label className="mt-6">{s.blessings}</Label>
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzs-break mx-auto mt-6 max-w-xl text-sm leading-loose whitespace-pre-line text-[var(--wzs-soft)]"
          >
            {p.data.blessing}
          </p>
        )}
        <h2 className="sr-only">{s.blessings}</h2>
        <p className="w-display wzs-break mx-auto mt-8 max-w-2xl text-[calc(clamp(1.25rem,12.86px,1.6rem)*var(--w-scale))] leading-[1.75]">
          {text}
        </p>
        <p className="w-display wzs-heading wzs-break mt-10 text-[calc(clamp(1.9rem,22.36px,2.8rem)*var(--w-scale))] leading-[1.15]">
          {bride}{" "}
          <span className="text-[0.6em] text-[var(--wzs-gold)] italic">
            &amp;
          </span>{" "}
          {groom}
        </p>
        {cols.length > 0 && (
          <div className="mt-10 grid gap-8 border-t border-[var(--wzs-stone)] pt-8">
            {cols.map((c) => (
              <div key={c.label} className="min-w-0">
                <Label>{c.label}</Label>
                <p className="w-display wzs-break mt-2 text-xl">{c.parents}</p>
              </div>
            ))}
          </div>
        )}
        {fams.length > 0 && (
          <div className="mt-8 grid gap-8 border-t border-[var(--wzs-stone)] pt-8">
            {fams.map((f, i) => (
              <div key={i} className="min-w-0">
                <h3 className="w-display wzs-heading wzs-break text-xl">
                  {tr(f.title, p.locale)}
                </h3>
                {f.members.length > 0 && (
                  <ul className="w-body wzs-break mt-3 space-y-1 text-sm text-[var(--wzs-soft)]">
                    {f.members.map((m, j) => (
                      <li key={j}>{m}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
        <p className="w-display wzs-break mt-10 text-lg text-[var(--wzs-soft)] italic">
          {s.requestPleasure}
        </p>
      </div>
    </Section>
  );
}

// ───────────────────────────── 10 A Beautiful Forever ─────────────────────────────

export function SageFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const s = sageStrings[p.locale];
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer className="wzs-root wzs-sagebg relative overflow-hidden px-5 py-24 text-center">
      <Silk tone="sage" />
      <div className="absolute inset-0 bg-[#4f6151]/35" aria-hidden />
      <div className="relative mx-auto max-w-2xl">
        <Label>
          <span aria-hidden>10 · </span>
          {s.forever}
        </Label>
        <OliveBranch className="mx-auto mt-8 w-36" />
        <p className="w-display wzs-break mt-8 leading-[1.02] font-light">
          <span
            className="block"
            style={big(bride, "clamp(2.6rem,44.72px,5.2rem)")}
          >
            {bride}
          </span>
          <span className="my-1 block text-2xl text-[#e6d7b8] italic">
            &amp;
          </span>
          <span
            className="block"
            style={big(groom, "clamp(2.6rem,44.72px,5.2rem)")}
          >
            {groom}
          </span>
        </p>
        {p.data.date && (
          <p className="w-display wzs-num mt-6 text-xl tracking-[0.12em]">
            {longDate(p.data.date, p.locale)}
          </p>
        )}
        {/* the ribbon, tied closed again */}
        <div className="relative mx-auto mt-10 h-8 max-w-sm" aria-hidden>
          <Ribbon className="absolute inset-x-0 top-1/2 h-5 -translate-y-1/2 opacity-90" />
          <span className="absolute top-1/2 left-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8fa08b] shadow-[0_1px_3px_rgb(0_0_0/0.25)]" />
        </div>
        {p.data.blessing && (
          <p
            lang="sa"
            className="w-body wzs-break mx-auto mt-10 max-w-md text-sm leading-loose whitespace-pre-line text-[#eef1ea]"
          >
            {p.data.blessing}
          </p>
        )}
        <p className="w-display mt-8 text-3xl">{p.t.thankYou}</p>
        <p className="w-body wzs-break mx-auto mt-3 max-w-md leading-[1.8] text-[#eef1ea]">
          {closing || p.t.thankYouLine}
        </p>
        {p.data.hashtag && (
          <p className="w-body mt-5 text-sm tracking-[0.08em] text-[#eef1ea]">
            {p.data.hashtag}
          </p>
        )}
        <p className="w-body mt-16 text-[0.75rem] text-[#e3e8de]">
          {p.t.madeWith}
        </p>
      </div>
    </footer>
  );
}
