import type { ReactNode } from "react";
import type { KankotriPagesProps } from "../extension";
import { eventDateParts, tr } from "../../engine/style";
import { siteStrings } from "../../engine/strings";
import { FamiliesPrint, PRINT_COPY, QrPlate, RsvpPrint, StaticPage, chunk, printPhotos, sectionOn, sectionProps } from "../kankotri-static-kit";
import { Photo } from "./art";
import { EventCard, LavenderFamily, LavenderFooter, LavenderStory, LavenderVenue, Portrait, Section, Title, names } from "./kankotri-static";
import { lavenderStrings } from "./strings";

/**
 * Lavender Dreams "full invitation": the website's own section components (static print port in kankotri-static.tsx,
 * the 559 px page a phone shows), one portrait / event / four photos per page. The countdown is printed as the date,
 * the directions button as the map QR, the RSVP form as the reply-by date + QR + contacts.
 */

type Pp = KankotriPagesProps;

const FILL = `.kr .lk-fill>section,.kr .lk-fill>footer{height:100%;display:flex;flex-direction:column;justify-content:center}.kr .lk-fill>section>div,.kr .lk-fill>footer>div.relative{width:100%}`;

function Page({ p, s = 1, children }: { p: Pp; s?: number; children: ReactNode }) {
  return (
    <StaticPage p={p} tpl="lavender" s={s}>
      <style>{FILL}</style>
      <div className="lk-fill" style={{ height: "100%" }}>
        {children}
      </div>
    </StaticPage>
  );
}

export function lavenderPages(p: Pp, cover: ReactNode): ReactNode[] {
  const sp = sectionProps(p);
  const s = lavenderStrings[p.locale];
  const t = siteStrings(p.locale);
  const c = PRINT_COPY[p.locale];
  const { groom, bride } = names(sp);
  const pages: ReactNode[] = [cover];
  const on = (k: string) => sectionOn(p, k);

  if (on("couple")) {
    const people = [
      { person: p.data.groom, name: groom, who: t.groom, of: t.sonOf },
      { person: p.data.bride, name: bride, who: t.bride, of: t.daughterOf, flip: true },
    ];
    people.forEach((x, i) =>
      pages.push(
        <Page p={p} s={0.86} key={`couple${i}`}>
          <Section id="couple" mood="mist" className="h-full">
            {i === 0 && <Title label={t.groom + " · " + t.bride} title={s.stars} />}
            <div className={i === 0 ? "mt-10" : ""}>
              <Portrait p={sp} {...x} />
            </div>
          </Section>
        </Page>,
      ),
    );
  }

  if (on("story") && (tr(p.data.story, p.locale) || (p.data.storyMilestones?.length ?? 0) > 0)) {
    const ms = p.data.storyMilestones ?? [];
    if (ms.length <= 2) {
      pages.push(
        <Page p={p} s={0.85} key="story">
          <LavenderStory {...sp} />
        </Page>,
      );
    } else {
      chunk(ms, Math.ceil(ms.length / Math.ceil(ms.length / 2))).forEach((part, i) =>
        pages.push(
          <Page p={p} s={0.85} key={`story${i}`}>
            <LavenderStory {...sp} data={{ ...p.data, story: i === 0 ? p.data.story : { en: "", gu: "", hi: "" }, storyMilestones: part }} />
          </Page>,
        ),
      );
    }
  }

  if (on("countdown") && p.data.date) {
    const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt);
    const d = eventDateParts(ceremony?.startsAt ?? `${p.data.date}T00:00:00+05:30`, p.locale);
    pages.push(
      <Page p={p} key="date">
        <Section id="countdown" mood="night" className="h-full" inner="max-w-5xl">
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2"
            style={{ maskImage: "radial-gradient(ellipse 60% 55% at 50% 55%, #000 30%, transparent 72%)", WebkitMaskImage: "radial-gradient(ellipse 60% 55% at 50% 55%, #000 30%, transparent 72%)" }}
            aria-hidden
          >
            <Photo kind="closeup" className="size-full object-cover object-bottom opacity-30" />
          </div>
          <Title label={t.saveTheDate} title={<span className="italic">{s.untilForever}</span>} />
          <div className="relative mt-14 text-center">
            <p className="w-display text-[2.4rem] leading-tight italic">{d?.weekday}</p>
            <p className="w-display mt-3 text-[3.2rem] leading-none">{d?.date}</p>
            {ceremony && d && <p className="w-body mt-6 text-lg tracking-[0.2em]">{d.time}</p>}
          </div>
        </Section>
      </Page>,
    );
  }

  if (on("timeline")) {
    p.data.events.forEach((e, i) =>
      pages.push(
        <Page p={p} s={i === 0 ? 0.76 : 0.8} key={`ev${e.id}`}>
          <Section id="timeline" mood="ivory" className="h-full">
            {i === 0 && (
              <div className="mb-8">
                <Title label={t.programme} title={s.celebration} />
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
        <LavenderVenue {...sp} mapQr={mapQr} />
      </Page>,
    );
  }

  if (on("gallery")) {
    chunk(printPhotos(p), 4).forEach((part, i) =>
      pages.push(
        <Page p={p} s={0.9} key={`gal${i}`}>
          <Section id="gallery" mood="ivory" className="h-full">
            {i === 0 && (
              <div className="mb-10">
                <Title label={t.gallery} title={<span className="italic">{s.memories}</span>} />
              </div>
            )}
            <ul className="grid grid-cols-2 gap-3">
              {part.map((ph, j) => (
                <li key={j} className={`aspect-[3/4] overflow-hidden rounded-xl bg-[#D9C8ED] ${j % 2 ? "mt-6" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- storage URL, printed by Chromium */}
                  <img src={ph.src} alt={ph.alt} className="size-full object-cover" />
                </li>
              ))}
            </ul>
          </Section>
        </Page>,
      ),
    );
  }

  if (on("family")) {
    const hasFams = p.data.families.length > 0;
    pages.push(
      <Page p={p} s={0.85} key="fam">
        <LavenderFamily {...sp} data={{ ...p.data, families: [] }} />
      </Page>,
    );
    if (hasFams)
      pages.push(
        <Page p={p} s={0.9} key="fams">
          <Section id="family" mood="mist" className="h-full" inner="max-w-4xl">
            <div className="wzl-card relative rounded-[0.5rem] px-6 py-16">
              <FamiliesPrint p={p} />
            </div>
          </Section>
        </Page>,
      );
  }

  if (on("rsvp") && p.data.rsvp.enabled) {
    pages.push(
      <Page p={p} key="rsvp">
        <Section id="rsvp" mood="mist" className="h-full">
          <RsvpPrint p={p} kicker={t.rsvp} title={<span className="italic">{t.rsvp}</span>} tagClass="wzl-tag" />
        </Section>
      </Page>,
    );
  }

  if (on("footer")) {
    pages.push(
      <Page p={p} key="end">
        <LavenderFooter {...sp} />
      </Page>,
    );
  }
  return pages;
}
