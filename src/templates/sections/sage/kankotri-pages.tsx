import type { ReactNode } from "react";
import type { KankotriPagesProps } from "../extension";
import { eventDateParts, photoTreatment, tr } from "../../engine/style";
import { siteStrings } from "../../engine/strings";
import { FamiliesPrint, PRINT_COPY, QrPlate, RsvpPrint, StaticPage, chunk, printPhotos, sectionOn, sectionProps } from "../kankotri-static-kit";
import { EventCard, Portrait, SageFamily, SageFooter, SageStory, SageVenue, Section, Title, names } from "./kankotri-static";
import { sageStrings } from "./strings";

/**
 * Sage & Silk "full invitation": the website's own section components (static print port in kankotri-static.tsx,
 * the 559 px page a phone shows), one portrait / celebration / four photos per page. The countdown is printed as the
 * date, the directions button as the map QR, the RSVP form as the reply-by date + QR + contacts.
 */

type Pp = KankotriPagesProps;

const FILL = `.kr .sk-fill>section,.kr .sk-fill>footer{height:100%;display:flex;flex-direction:column;justify-content:center}.kr .sk-fill>section>div.relative,.kr .sk-fill>footer>div.relative{width:100%}`;

function Page({ p, s = 1, children }: { p: Pp; s?: number; children: ReactNode }) {
  return (
    <StaticPage p={p} tpl="sage" s={s}>
      <style>{FILL}</style>
      <div className="sk-fill" style={{ height: "100%" }}>
        {children}
      </div>
    </StaticPage>
  );
}

export function sagePages(p: Pp, cover: ReactNode): ReactNode[] {
  const sp = sectionProps(p);
  const s = sageStrings[p.locale];
  const t = siteStrings(p.locale);
  const c = PRINT_COPY[p.locale];
  const { groom, bride } = names(sp);
  const pages: ReactNode[] = [cover];
  const on = (k: string) => sectionOn(p, k);

  if (on("couple")) {
    const people = [
      { person: p.data.bride, name: bride, who: s.bride, of: s.daughterOf },
      { person: p.data.groom, name: groom, who: s.groom, of: s.sonOf, low: true },
    ];
    people.forEach((x, i) =>
      pages.push(
        <Page p={p} s={0.85} key={`couple${i}`}>
          <Section id="couple" className="h-full !py-12">
            {i === 0 && <Title n="02" title={s.beginning} />}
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
    const parts = ms.length <= 2 ? [ms] : chunk(ms, Math.ceil(ms.length / Math.ceil(ms.length / 2)));
    parts.forEach((part, i) =>
      pages.push(
        <Page p={p} s={0.85} key={`story${i}`}>
          <SageStory {...sp} data={{ ...p.data, story: i === 0 ? p.data.story : { en: "", gu: "", hi: "" }, storyMilestones: part }} />
        </Page>,
      ),
    );
  }

  if (on("countdown") && p.data.date) {
    const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt);
    const d = eventDateParts(ceremony?.startsAt ?? `${p.data.date}T00:00:00+05:30`, p.locale);
    pages.push(
      <Page p={p} key="date">
        <Section id="countdown" inner="max-w-4xl" className="h-full text-center">
          <Title n="04" title={s.countdown} />
          <p className="w-display wzs-break mt-3 text-xl text-[var(--wzs-soft)] italic">{s.until}</p>
          <p className="w-display mt-14 text-[2.2rem] leading-tight italic">{d?.weekday}</p>
          <p className="w-display wzs-heading mt-2 text-[3.2rem] leading-[1.05]">{d?.date}</p>
          {ceremony && d && <p className="w-body mt-6 text-lg tracking-[0.2em]">{d.time}</p>}
        </Section>
      </Page>,
    );
  }

  if (on("timeline")) {
    p.data.events.forEach((e, i) =>
      pages.push(
        <Page p={p} s={0.85} key={`ev${e.id}`}>
          <Section id="timeline" tone="linen" className="h-full !py-12">
            {i === 0 && <Title n="05" title={s.celebrations} className="mb-10" />}
            <EventCard e={e} p={sp} i={i} />
          </Section>
        </Page>,
      ),
    );
  }

  if (on("venue") && p.data.venue?.name) {
    const mapQr = p.mapQrSvg ? (
      <div className="mt-8">
        <QrPlate svg={p.mapQrSvg} size={104} />
        <p className="w-body mt-3 text-xs text-[var(--wzs-soft)]">{c.scanMap}</p>
      </div>
    ) : null;
    pages.push(
      <Page p={p} s={0.85} key="venue">
        <SageVenue {...sp} mapQr={mapQr} />
      </Page>,
    );
  }

  if (on("gallery")) {
    const photos = printPhotos(p).map((g) => ({ ...g, treatment: photoTreatment(p.data, g.src, "original") }));
    chunk(photos, 4).forEach((part, i) =>
      pages.push(
        <Page p={p} s={0.9} key={`gal${i}`}>
          <Section id="gallery" className="h-full">
            {i === 0 && <Title n="07" title={s.moments} className="mb-12" />}
            <div className="grid grid-cols-2 gap-3">
              {part.map((ph, j) => (
                <div key={j} className={`aspect-[3/4] overflow-hidden rounded-[0.5rem] bg-[#E6E2D3] ${j % 2 ? "mt-6" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- storage URL, printed by Chromium */}
                  <img src={ph.src} alt={ph.alt} data-treatment={ph.treatment} className="size-full object-cover" />
                </div>
              ))}
            </div>
          </Section>
        </Page>,
      ),
    );
  }

  if (on("family")) {
    pages.push(
      <Page p={p} s={0.85} key="fam">
        <SageFamily {...sp} data={{ ...p.data, families: [] }} />
      </Page>,
    );
    if (p.data.families.length > 0)
      pages.push(
        <Page p={p} s={0.9} key="fams">
          <Section id="family" tone="linen" inner="max-w-3xl" className="h-full">
            <div className="wzs-paper wzs-deckle wzs-card relative px-6 py-16">
              <FamiliesPrint p={p} />
            </div>
          </Section>
        </Page>,
      );
  }

  if (on("rsvp") && p.data.rsvp.enabled) {
    pages.push(
      <Page p={p} key="rsvp">
        <Section id="rsvp" className="h-full">
          <RsvpPrint p={p} kicker={t.rsvp} title={t.rsvp} />
        </Section>
      </Page>,
    );
  }

  if (on("footer")) {
    pages.push(
      <Page p={p} s={0.85} key="end">
        <SageFooter {...sp} />
      </Page>,
    );
  }
  return pages;
}
