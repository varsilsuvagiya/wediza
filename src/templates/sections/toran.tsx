import { ChevronDown, Clock, MapPin } from "lucide-react";
import { eventDateParts, longDate, safeUrl, tr } from "../engine/style";
import type { SiteLocale } from "../engine/types";
import { kankotriStrings } from "../kankotri/strings";
import { GaneshMark, Shell, type SectionProps } from "./shared";
import { CountdownClock } from "./countdown-clock";
import { ScratchCard } from "./scratch-card";

/**
 * "Toran" section designs: paper ground, marigold toran garlands, monogram wreath, letter-style
 * invitation, scratch-to-reveal date, story timeline on a twisted thread, rich event cards,
 * photos hung on garland strings and a dark closing. Original vector artwork; palette-driven.
 */

const first = (s: string) => Array.from(s.trim())[0] ?? "";
const names = (p: SectionProps) => ({ groom: tr(p.data.groom.name, p.locale), bride: tr(p.data.bride.name, p.locale) });

/** Vertical marigold-and-jasmine string. */
function MarigoldString({ className }: { className?: string }) {
  return (
    <div
      className={`w-[10px] ${className ?? ""}`}
      style={{
        background:
          "radial-gradient(circle at 50% 50%, #f08a24 0 4.2px, transparent 4.6px) 0 0 / 10px 22px, radial-gradient(circle at 50% 50%, #ffd166 0 3.6px, transparent 4px) 0 11px / 10px 22px, linear-gradient(90deg, transparent 4.5px, #f4efe2 4.5px 5.5px, transparent 5.5px)",
      }}
      aria-hidden
    />
  );
}

/** Mango-leaf band with marigold tassels: the toran over the door. */
function ToranBand({ className }: { className?: string }) {
  const tassels = [8, 20, 32, 44, 56, 68, 80, 92];
  return (
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" className={className} aria-hidden>
      <path d="M0 0h100v7c-4 0-4 4-8.3 4S87.4 7 83.3 7 79 11 75 11s-4.3-4-8.4-4-4.2 4-8.3 4-4.2-4-8.3-4-4.2 4-8.3 4-4.2-4-8.3-4S29.2 11 25 11s-4.2-4-8.3-4-4.2 4-8.4 4S4 7 0 7z" style={{ fill: "color-mix(in oklab, var(--w-accent2) 85%, #000)" }} />
      {Array.from({ length: 25 }, (_, i) => (
        <path key={i} d={`M${i * 4 + 2} 2l1.4 4-1.4 2.4-1.4-2.4z`} style={{ fill: "color-mix(in oklab, var(--w-accent2) 55%, #9be27a)" }} opacity="0.8" />
      ))}
      {tassels.map((x) => (
        <g key={x}>
          <line x1={x} y1="8" x2={x} y2="19" stroke="#f4efe2" strokeWidth="0.35" />
          {[11, 14, 17].map((y, j) => (
            <circle key={y} cx={x} cy={y} r={j === 2 ? 1.6 : 1.25} fill={j % 2 ? "#ffd166" : "#f08a24"} />
          ))}
        </g>
      ))}
    </svg>
  );
}

/** Brass diya. */
function Diya({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 60" className={className} aria-hidden>
      <path d="M20 4c3 5 4 9 0 14-4-5-3-9 0-14z" fill="#ffb347" />
      <path d="M20 8c1.5 3 2 5 0 8-2-3-1.5-5 0-8z" fill="#fff2b3" />
      <path d="M6 22h28c-1 6-6 10-14 10S7 28 6 22z" fill="#c9962e" />
      <rect x="17" y="32" width="6" height="14" fill="#b3822a" />
      <path d="M8 56c2-6 6-10 12-10s10 4 12 10z" fill="#c9962e" />
    </svg>
  );
}

function WaxSeal({ a, b, size = "size-28" }: { a: string; b: string; size?: string }) {
  return (
    <div
      className={`${size} mx-auto grid place-items-center rounded-full`}
      style={{ background: "radial-gradient(circle at 36% 30%, #f3b4ad 0%, #d98a83 50%, #b8655e 100%)", boxShadow: "0 10px 24px -10px rgba(80,20,20,0.5), inset 0 -5px 12px rgba(0,0,0,0.18)" }}
      aria-hidden
    >
      <span className="grid size-[76%] place-items-center rounded-full border-2 border-white/40 text-white/90">
        <span className="w-display text-3xl italic">
          {first(a)}
          {first(b)}
        </span>
      </span>
    </div>
  );
}

export function ToranHero(p: SectionProps) {
  const { groom, bride } = names(p);
  const welcome = tr(p.data.welcome, p.locale);
  return (
    <header id="hero" className="relative flex min-h-[100svh] flex-col items-center overflow-hidden px-8 pt-[15vh] pb-24 text-center">
      <ToranBand className="absolute inset-x-0 top-0 h-[16vh] w-full" />
      <MarigoldString className="absolute top-[6vh] bottom-0 left-2" />
      <MarigoldString className="absolute top-[6vh] right-2 bottom-0" />
      <Diya className="absolute bottom-3 left-5 h-16" />
      <Diya className="absolute right-5 bottom-3 h-16" />

      <GaneshMark className="mx-auto mt-4 size-14" />
      <p lang="sa" className="w-accent-text mt-2 text-base">॥ श्री गणेशाय नमः ॥</p>

      {/* Monogram inside a leaf wreath */}
      <div className="relative my-6 grid size-56 place-items-center">
        <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden>
          <circle cx="100" cy="100" r="84" fill="none" style={{ stroke: "var(--w-accent)" }} strokeWidth="1.2" />
          {Array.from({ length: 22 }, (_, i) => {
            const a = (i / 22) * Math.PI * 2;
            const x = 100 + Math.cos(a) * 84;
            const y = 100 + Math.sin(a) * 84;
            const rot = (a * 180) / Math.PI + (i % 2 ? 60 : 120);
            return <ellipse key={i} cx={x} cy={y} rx="9" ry="3.4" transform={`rotate(${rot} ${x} ${y})`} style={{ fill: i % 3 === 0 ? "var(--w-accent)" : "color-mix(in oklab, var(--w-accent2) 70%, var(--w-bg))" }} />;
          })}
        </svg>
        <span className="w-display relative text-[5.5rem] leading-none" aria-hidden>
          {first(groom)}
          <span className="w-accent-text -ml-2 align-[-0.15em] text-[4rem]">{first(bride)}</span>
        </span>
      </div>

      <h1 className="w-script text-[calc(3.1rem*var(--w-scale))] leading-tight">
        {groom} <span className="w-accent-text text-[0.7em]">&amp;</span> {bride}
      </h1>
      {welcome && <p className="w-body w-muted mt-3 max-w-xs text-lg leading-relaxed italic">{welcome}</p>}
      {p.data.date && <p className="w-display mt-3 tracking-wide">{longDate(p.data.date, p.locale)}</p>}

      <a href="#invitation" className="w-btn w-btn-solid absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full px-6">
        {p.t.scrollDown} <ChevronDown className="size-4" aria-hidden />
      </a>
    </header>
  );
}

export function ToranInvitation(p: SectionProps) {
  const { groom, bride } = names(p);
  const k = kankotriStrings[p.locale as SiteLocale];
  const text = tr(p.data.invitation, p.locale) || k.defaultInvitation.replace("{groom}", groom).replace("{bride}", bride);
  const person = (prefix: string, name: string, of: string, parents: string) => (
    <div className="mt-8">
      {prefix && <p className="w-accent-text text-lg">{prefix}</p>}
      <p className="w-script text-[calc(3.2rem*var(--w-scale))] leading-none">{name}</p>
      {parents && (
        <>
          <p className="w-label mt-4">— {of} —</p>
          <p className="w-display mt-1 text-xl">{parents}</p>
        </>
      )}
    </div>
  );
  return (
    <Shell id="invitation" narrow>
      <div className="w-surface border border-[var(--w-line)] p-2 shadow-sm">
        <div className="border border-[var(--w-line)] px-6 py-10 text-center">
          <p lang="sa" className="w-accent-text text-xl">॥ श्री ॥</p>
          <p className="w-label mt-2">{p.t.theInvitation}</p>
          <p className="w-body mt-6 text-[1.15rem] leading-[1.9]">{text}</p>
          <div className="mx-auto mt-8 h-px w-2/3 bg-[var(--w-line)]" />
          {person(k.groomPrefix, groom, p.t.sonOf, tr(p.data.groom.parents, p.locale))}
          <p className="w-display w-accent-text mt-6 text-2xl">&amp;</p>
          {person(k.bridePrefix, bride, p.t.daughterOf, tr(p.data.bride.parents, p.locale))}
        </div>
      </div>
    </Shell>
  );
}

export function ToranCountdown(p: SectionProps) {
  const { groom, bride } = names(p);
  const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt)?.startsAt ?? (p.data.date ? `${p.data.date}T00:00:00+05:30` : null);
  if (!p.data.date && !ceremony) return null;
  return (
    <Shell id="countdown" narrow className="text-center">
      <p lang="hi" className="w-accent-text">शुभ विवाह</p>
      <h2 className="w-display w-h2 mt-2">{p.t.saveTheDate}</h2>
      <div className="mt-8">
        <ScratchCard label={p.t.scratch} hint={p.t.scratchHint} monogram={`${first(groom)}${first(bride)}`}>
          <div>
            <p className="w-label">{p.t.saveTheDate}</p>
            <p className="w-display mt-2 text-3xl">{longDate(p.data.date, p.locale)}</p>
            {p.data.city && <p className="w-muted mt-1">{tr(p.data.city, p.locale)}</p>}
          </div>
        </ScratchCard>
      </div>
      {ceremony && (
        <div className="mt-10">
          <CountdownClock target={ceremony} style="boxes" labels={{ days: p.t.days, hours: p.t.hours, minutes: p.t.minutes, seconds: p.t.seconds, married: p.t.married }} />
          <p className="w-body w-muted mt-3 italic">{p.t.untilKnot}</p>
        </div>
      )}
    </Shell>
  );
}

export function ToranStory(p: SectionProps) {
  const ms = p.data.storyMilestones ?? [];
  const story = tr(p.data.story, p.locale);
  if (ms.length === 0 && !story) return null;
  return (
    <Shell id="story" narrow>
      <p className="w-label text-center">{p.t.milestones}</p>
      {story && <p className="w-body mx-auto mt-4 max-w-md text-center text-lg italic">{story}</p>}
      {ms.length > 0 && (
        <ol className="relative mt-10 pl-9">
          <span
            className="absolute top-2 bottom-2 left-2.5 w-[5px] rounded-full"
            style={{ background: "repeating-linear-gradient(160deg, var(--w-accent2) 0 4px, var(--w-bg) 4px 6px, color-mix(in oklab, var(--w-accent) 70%, #fff) 6px 10px, var(--w-bg) 10px 12px)" }}
            aria-hidden
          />
          {ms.map((m, i) => (
            <li key={i} className="relative pb-12 last:pb-0">
              <span className="absolute top-1.5 -left-[30px] size-4 rounded-full border-2 border-[var(--w-bg)] shadow" style={{ background: "radial-gradient(circle at 35% 30%, #fff3c4, var(--w-accent))" }} aria-hidden />
              {tr(m.label, p.locale) && <p className="w-body w-accent-text italic">{tr(m.label, p.locale)}</p>}
              <h3 className="w-display mt-1 text-[1.9rem] leading-tight">{tr(m.title, p.locale)}</h3>
              {tr(m.text, p.locale) && <p className="w-body mt-3 text-[1.1rem] leading-relaxed">{tr(m.text, p.locale)}</p>}
              {m.photos.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-4">
                  {m.photos.slice(0, 2).map((u, j) => {
                    const src = safeUrl(u);
                    return src ? (
                      <figure key={j} className={`w-40 bg-white p-2 pb-7 shadow-lg ${j % 2 ? "rotate-[3deg]" : "-rotate-[2deg]"}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- storage URL */}
                        <img src={src} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" />
                      </figure>
                    ) : null;
                  })}
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </Shell>
  );
}

export function ToranTimeline(p: SectionProps) {
  if (p.data.events.length === 0) return null;
  return (
    <Shell id="timeline" narrow>
      <p className="w-label text-center">{p.t.events}</p>
      <h2 className="w-display w-h2 mt-2 text-center">{p.t.joinUs}</h2>
      <div className="mt-10 space-y-8">
        {p.data.events.map((e) => {
          const d = eventDateParts(e.startsAt, p.locale);
          const end = eventDateParts(e.endsAt, p.locale);
          const img = safeUrl(e.image);
          const maps = safeUrl(e.mapsUrl);
          const desc = tr(e.description, p.locale);
          return (
            <article key={e.id} className="w-surface overflow-hidden border border-[var(--w-line)] shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element -- storage URL */}
              {img && <img src={img} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />}
              <div className="m-2 border border-[var(--w-line)] px-5 py-8 text-center">
                {tr(e.tagline, p.locale) && <p className="w-label">{tr(e.tagline, p.locale)}</p>}
                <h3 className="w-display mt-1 text-[2.1rem] leading-tight">{tr(e.name, p.locale)}</h3>
                <div className="mx-auto my-4 h-px w-3/4 bg-[var(--w-line)]" />
                {d && <p className="w-display text-lg">{d.weekday}, {d.date}</p>}
                {d && <p className="w-body mt-1 text-xl font-semibold">{d.time}{end ? ` – ${end.time}` : ""}</p>}
                {desc && <p className="w-body mt-5 text-[1.08rem] leading-relaxed">{desc}</p>}
                {(e.program?.length ?? 0) > 0 && (
                  <div className="mt-6">
                    <p className="w-label">{p.t.programme}</p>
                    <ul className="mt-2">
                      {e.program!.map((it, i) => (
                        <li key={i} className="border-t border-dotted border-[var(--w-line)] py-2.5 last:border-b">
                          <p className="w-body inline-flex items-center gap-1.5 font-semibold"><Clock className="size-3.5 opacity-60" aria-hidden />{it.time}</p>
                          <p className="w-body">{tr(it.title, p.locale)}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {e.venue && (
                  <div className="mt-6">
                    <p className="w-label">{p.t.where}</p>
                    <p className="w-display mt-1 text-xl">{e.venue}</p>
                    {e.address && <p className="w-body w-muted italic">{e.address}</p>}
                  </div>
                )}
                {e.dressCode && (
                  <div className="mt-4">
                    <p className="w-label">{p.t.dressCode}</p>
                    <p className="w-display mt-1 text-lg">{e.dressCode}</p>
                  </div>
                )}
                {maps && (
                  <a href={maps} target="_blank" rel="noopener noreferrer" className="w-btn mt-6 rounded-full border-2 px-6">
                    <MapPin className="size-4" aria-hidden /> {p.t.directions}
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </Shell>
  );
}

export function ToranGallery(p: SectionProps) {
  const photos = p.data.gallery.map((g) => safeUrl(g.url)).filter((u): u is string => !!u).slice(0, 8);
  if (photos.length === 0) return null;
  const cols = [photos.filter((_, i) => i % 2 === 0), photos.filter((_, i) => i % 2 === 1)];
  return (
    <section id="gallery" className="reveal relative px-4 py-20">
      <h2 className="w-display w-h2 text-center">{p.t.momentsTitle}</h2>
      <ToranBand className="mt-6 h-14 w-full" />
      <div className="mx-auto -mt-2 grid max-w-md grid-cols-2 gap-6 px-2">
        {cols.map((col, ci) => (
          <div key={ci} className={`relative flex flex-col items-center gap-10 ${ci ? "pt-16" : ""}`}>
            <MarigoldString className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2" />
            {col.map((u, i) => (
              <figure key={i} className={`relative w-full bg-white p-2 pb-8 shadow-lg ${(i + ci) % 2 ? "rotate-[3deg]" : "-rotate-[3deg]"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- storage URL */}
                <img src={u} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" />
              </figure>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export function ToranFooter(p: SectionProps) {
  const { groom, bride } = names(p);
  const families = p.data.families.map((f) => tr(f.title, p.locale)).filter(Boolean);
  const closing = tr(p.data.closing, p.locale);
  return (
    <footer className="relative px-6 pt-16 pb-28 text-center" style={{ background: "linear-gradient(180deg, color-mix(in oklab, var(--w-text) 92%, #000), color-mix(in oklab, var(--w-text) 75%, #000))", color: "var(--w-bg)" }}>
      <div className="flex items-end justify-center gap-6">
        <Diya className="h-20" />
        <WaxSeal a={groom} b={bride} />
        <Diya className="h-20" />
      </div>
      {closing && <p className="w-body mx-auto mt-8 max-w-sm text-xl leading-relaxed italic">{closing}</p>}
      <p className="w-seal-hint mt-8 text-xs opacity-80">{p.t.warmRegards}</p>
      {families.length > 0 && <p className="w-display mt-2 text-2xl">{families.join(" & ")}</p>}
      <p className="w-script mt-4 text-[3rem] leading-none">
        {groom} <span className="text-[0.7em] opacity-80">&amp;</span> {bride}
      </p>
      {p.data.hashtag && <p className="mt-3 text-sm tracking-[0.2em] opacity-85">{p.data.hashtag}</p>}
      <div className="mx-auto mt-10 h-px w-2/3 bg-current opacity-25" />
      <p className="mt-6 text-[0.75rem] opacity-80">{p.t.madeWith}</p>
    </footer>
  );
}
