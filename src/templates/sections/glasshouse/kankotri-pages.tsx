import type { ReactNode } from "react";
import type { KankotriPagesProps } from "../extension";
import { eventDateParts, safeUrl, tr } from "../../engine/style";
import { siteStrings } from "../../engine/strings";
import { PRINT_COPY, QrPlate, RsvpPrint, StaticPage, sectionOn, sectionProps } from "../kankotri-static-kit";
import { Photo } from "./art";
import {
  GlasshouseFamily,
  GlasshouseFooter,
  GlasshouseHero,
  GlasshouseStory,
  GlasshouseVenue,
  EventCard,
  Portrait,
  Section,
  Title,
  names,
} from "./kankotri-static";
import { glasshouseStrings } from "./strings";

/**
 * Garden Romance "full invitation": the website's own section components (ported to static print markup in
 * kankotri-static.tsx, at the 559 px page a phone shows) on one page each. Tall sections are split where the website
 * has natural joints: one portrait, one event, four photos, the milestones in pairs. Interactive parts become print:
 * the countdown is the revealed date, the directions button the map QR, the RSVP form the reply-by date + QR.
 */

type Pp = KankotriPagesProps;

/** Fill the page with the section (the website's sections are `<section><div class="relative mx-auto">`). */
const FILL = `.kr .gk-fill>section,.kr .gk-fill>footer{height:100%;display:flex;flex-direction:column;justify-content:center}.kr .gk-fill>section>div,.kr .gk-fill>footer>div.relative{width:100%}.kr .gk-fill>footer{padding-top:60px}`;

function Page({ p, s = 1, children, bg }: { p: Pp; s?: number; children: ReactNode; bg?: string }) {
  return (
    <StaticPage p={p} tpl="glasshouse" s={s} bg={bg}>
      <style>{FILL}</style>
      <div className="gk-fill" style={{ height: "100%" }}>
        {children}
      </div>
    </StaticPage>
  );
}

const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));

export function glasshousePages(p: Pp, cover: ReactNode): ReactNode[] {
  const sp = sectionProps(p);
  const s = glasshouseStrings[p.locale];
  const t = siteStrings(p.locale);
  const c = PRINT_COPY[p.locale];
  const { groom, bride } = names(sp);
  const pages: ReactNode[] = [cover];
  const on = (k: string) => sectionOn(p, k);

  // The couple: one portrait per page (the website's heading on the first).
  if (on("couple")) {
    const people = [
      { person: p.data.groom, name: groom, who: t.groom, of: t.sonOf },
      { person: p.data.bride, name: bride, who: t.bride, of: t.daughterOf, flip: true },
    ];
    people.forEach((x, i) => {
      pages.push(
        <Page p={p} s={0.86} key={`couple${i}`}>
          <Section id="couple" mood="ivory" className="h-full">
            {i === 0 && <Title label={s.heartsGrow} title={s.ourStory} align="center" />}
            <div className={i === 0 ? "mt-10" : ""}>
              <Portrait p={sp} {...x} />
            </div>
          </Section>
        </Page>,
      );
    });
  }

  // The story: the quote first, then the stepping stones two at a time.
  if (on("story") && (tr(p.data.story, p.locale) || (p.data.storyMilestones?.length ?? 0) > 0)) {
    const ms = p.data.storyMilestones ?? [];
    if (ms.length <= 2) {
      pages.push(
        <Page p={p} s={0.85} key="story">
          <GlasshouseStory {...sp} />
        </Page>,
      );
    } else {
      chunk(ms, Math.ceil(ms.length / Math.ceil(ms.length / 2))).forEach((part, i) =>
        pages.push(
          <Page p={p} s={0.8} key={`story${i}`}>
            <GlasshouseStory {...sp} data={{ ...p.data, story: i === 0 ? p.data.story : { en: "", gu: "", hi: "" }, storyMilestones: part }} />
          </Page>,
        ),
      );
    }
  }

  // The date: the countdown of the website is printed as the date it counts down to.
  if (on("countdown") && p.data.date) {
    const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt);
    const d = eventDateParts(ceremony?.startsAt ?? `${p.data.date}T00:00:00+05:30`, p.locale);
    pages.push(
      <Page p={p} key="date">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <Photo kind="ceiling" className="size-full object-cover" />
        </div>
        <div className="wzg-veil pointer-events-none absolute inset-0" aria-hidden />
        <Section id="countdown" mood="forest" className="h-full">
          <div className="relative">
            <Title label={t.saveTheDate} title={<span className="italic">{s.untilForever}</span>} align="center" />
            <p className="w-display wzg-wrap mt-14 text-center text-[2.6rem] leading-tight italic">{d?.weekday}</p>
            <p className="w-display wzg-num mt-3 text-center text-[3.4rem] leading-none">{d?.date}</p>
            {d && ceremony && <p className="w-body mt-6 text-center text-lg tracking-[0.2em]">{d.time}</p>}
          </div>
        </Section>
      </Page>,
    );
  }

  // The programme: one celebration per page.
  if (on("timeline")) {
    p.data.events.forEach((e, i) =>
      pages.push(
        <Page p={p} s={i === 0 ? 0.76 : 0.8} key={`ev${e.id}`}>
          <Section id="timeline" mood="ivory" className="h-full">
            {i === 0 && (
              <div className="mb-8">
                <Title label={t.programme} title={s.celebrations} align="center" />
              </div>
            )}
            <EventCard e={e} p={sp} i={i} />
          </Section>
        </Page>,
      ),
    );
  }

  if (on("venue") && p.data.venue?.name) {
    const mapQr = p.mapQrSvg ? (
      <div className="mt-7">
        <QrPlate svg={p.mapQrSvg} size={104} />
        <p className="w-body mt-2 text-xs text-[var(--w-muted)]">{c.scanMap}</p>
      </div>
    ) : null;
    pages.push(
      <Page p={p} s={0.82} key="venue">
        <GlasshouseVenue {...sp} mapQr={mapQr} />
      </Page>,
    );
  }

  // The gallery: four photos on a page.
  if (on("gallery")) {
    const photos = p.data.gallery
      .map((g) => ({ src: safeUrl(g.url), alt: g.alt ?? "" }))
      .filter((g): g is { src: string; alt: string } => !!g.src)
      .slice(0, 13);
    chunk(photos, 4).forEach((part, i) =>
      pages.push(
        <Page p={p} s={0.9} key={`gal${i}`}>
          <Section id="gallery" mood="ivory" className="h-full">
            {i === 0 && (
              <div className="mb-10">
                <Title label={t.gallery} title={<span className="italic">{s.memories}</span>} />
              </div>
            )}
            <div className="grid grid-cols-2 gap-3">
              {part.map((ph, j) => (
                <div key={j} className={`wzg-pane relative overflow-hidden bg-[#E9E1D2] ${j % 2 ? "mt-6" : ""} aspect-[3/4]`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- storage URL, printed by Chromium */}
                  <img src={ph.src} alt={ph.alt} className="size-full object-cover" />
                  <span className="wzg-mullions pointer-events-none absolute inset-0" aria-hidden />
                </div>
              ))}
            </div>
          </Section>
        </Page>,
      ),
    );
  }

  if (on("family")) {
    const hasFams = p.data.families.length > 0;
    pages.push(
      <Page p={p} s={0.85} key="fam">
        <GlasshouseFamily {...sp} part={hasFams ? "head" : undefined} />
      </Page>,
    );
    if (hasFams)
      pages.push(
        <Page p={p} s={0.85} key="fams">
          <GlasshouseFamily {...sp} part="fams" />
        </Page>,
      );
  }

  if (on("rsvp") && p.data.rsvp.enabled) {
    pages.push(
      <Page p={p} key="rsvp">
        <Section id="rsvp" mood="linen" className="h-full">
          <RsvpPrint p={p} kicker={t.rsvp} title={<span className="italic">{t.rsvp}</span>} tagClass="wzg-tag" />
        </Section>
      </Page>,
    );
  }

  if (on("footer")) {
    pages.push(
      <Page p={p} key="end">
        <GlasshouseFooter {...sp} />
      </Page>,
    );
  }
  return pages;
}

export { GlasshouseHero };
