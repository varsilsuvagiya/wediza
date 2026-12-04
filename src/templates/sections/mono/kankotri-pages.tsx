import type { ReactNode } from "react";
import type { KankotriPagesProps } from "../extension";
import { eventDateParts, photoTreatment, tr } from "../../engine/style";
import { siteStrings } from "../../engine/strings";
import { FamiliesPrint, PRINT_COPY, QrPlate, RsvpPrint, StaticPage, chunk, printPhotos, sectionOn, sectionProps } from "../kankotri-static-kit";
import { Sprockets } from "./art";
import { Chapter, MonoFamily, MonoFooter, MonoStory, MonoVenue, Portrait, Section, Title, names } from "./kankotri-static";
import { dotDate, monoStrings } from "./strings";

/**
 * Monochrome Love "full invitation": the website's own section components (static print port in kankotri-static.tsx,
 * the 559 px page a phone shows), one portrait / chapter / four film frames per page. The countdown leader is printed
 * as the date, the directions button as the map QR, the RSVP form as the reply-by date + QR + contacts.
 */

type Pp = KankotriPagesProps;

const FILL = `.kr .mk-fill>section,.kr .mk-fill>footer{height:100%;display:flex;flex-direction:column;justify-content:center}.kr .wzk-track{flex-direction:column;align-items:center;overflow:visible;padding-bottom:0}.kr .wzk-strip+div{display:none}.kr .mk-fill>section>div.relative,.kr .mk-fill>footer>div.relative{width:100%}`;

function Page({ p, s = 1, children }: { p: Pp; s?: number; children: ReactNode }) {
  return (
    <StaticPage p={p} tpl="mono" s={s}>
      <style>{FILL}</style>
      <div className="mk-fill" style={{ height: "100%" }}>
        {children}
      </div>
    </StaticPage>
  );
}

export function monoPages(p: Pp, cover: ReactNode): ReactNode[] {
  const sp = sectionProps(p);
  const s = monoStrings[p.locale];
  const t = siteStrings(p.locale);
  const c = PRINT_COPY[p.locale];
  const { groom, bride } = names(sp);
  const pages: ReactNode[] = [cover];
  const on = (k: string) => sectionOn(p, k);

  if (on("couple")) {
    const people = [
      { person: p.data.bride, name: bride, who: s.bride, of: s.daughterOf, art: "doorway" as const, pos: "44% 50%", frame: "Frame A" },
      { person: p.data.groom, name: groom, who: s.groom, of: s.sonOf, art: "hall" as const, pos: "56% 50%", frame: "Frame B", low: true },
    ];
    people.forEach((x, i) =>
      pages.push(
        <Page p={p} s={0.82} key={`couple${i}`}>
          <Section id="couple" tone="light" className="h-full !py-12">
            {i === 0 && <Title code={["02", s.worlds]} title={s.worlds} />}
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
    const parts = ms.length <= 1 ? [ms] : chunk(ms, 1);
    parts.forEach((part, i) =>
      pages.push(
        <Page p={p} s={0.9} key={`story${i}`}>
          <MonoStory {...sp} data={{ ...p.data, story: i === 0 ? p.data.story : { en: "", gu: "", hi: "" }, storyMilestones: part }} />
        </Page>,
      ),
    );
  }

  if (on("countdown") && p.data.date) {
    const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt);
    const d = eventDateParts(ceremony?.startsAt ?? `${p.data.date}T00:00:00+05:30`, p.locale);
    pages.push(
      <Page p={p} key="date">
        <Section id="countdown" tone="light" className="h-full">
          <Title code={["04", s.countdown]} title={s.leader} />
          <p className="wzk-code wzk-soft mt-5">{dotDate(p.data.date)}</p>
          <div className="mt-14 border-t border-[#080808]/20 pt-8">
            <p className="w-display text-[2.2rem] leading-tight">{d?.weekday}</p>
            <p className="w-display wzk-title mt-2 text-[3.2rem] leading-[1.05]">{d?.date}</p>
            {ceremony && d && <p className="wzk-code wzk-soft mt-6">{d.time}</p>}
          </div>
        </Section>
      </Page>,
    );
  }

  if (on("timeline")) {
    p.data.events.forEach((e, i) =>
      pages.push(
        <Page p={p} s={0.85} key={`ev${e.id}`}>
          <Section id="timeline" tone="dark" className="h-full !py-12">
            {i === 0 && <Title code={["05", s.programme]} title={s.programme} align="center" className="mb-12" />}
            <Chapter e={e} p={sp} i={i} />
          </Section>
        </Page>,
      ),
    );
  }

  if (on("venue") && p.data.venue?.name) {
    const mapQr = p.mapQrSvg ? (
      <div className="mt-8">
        <QrPlate svg={p.mapQrSvg} size={104} />
        <p className="wzk-code wzk-soft mt-3">{c.scanMap}</p>
      </div>
    ) : null;
    pages.push(
      <Page p={p} s={0.85} key="venue">
        <MonoVenue {...sp} mapQr={mapQr} />
      </Page>,
    );
  }

  if (on("gallery")) {
    const photos = printPhotos(p).map((g) => ({ ...g, treatment: photoTreatment(p.data, g.src, "bw") }));
    chunk(photos, 4).forEach((part, i) =>
      pages.push(
        <Page p={p} s={0.9} key={`gal${i}`}>
          <Section id="gallery" tone="dark" className="h-full">
            {i === 0 && <Title code={["07", s.filmGallery, `${photos.length} frames`]} title={s.filmGallery} className="mb-8" />}
            <Sprockets className="mb-4" />
            <div className="grid grid-cols-2 gap-3">
              {part.map((ph, j) => (
                <div key={j} className={`aspect-[3/4] overflow-hidden bg-[#1a1a1a] ${j % 2 ? "mt-6" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- storage URL, printed by Chromium */}
                  <img src={ph.src} alt={ph.alt} data-treatment={ph.treatment} className="size-full object-cover" />
                </div>
              ))}
            </div>
            <Sprockets className="mt-4" />
          </Section>
        </Page>,
      ),
    );
  }

  if (on("family")) {
    pages.push(
      <Page p={p} s={0.85} key="fam">
        <MonoFamily {...sp} data={{ ...p.data, families: [] }} />
      </Page>,
    );
    if (p.data.families.length > 0)
      pages.push(
        <Page p={p} s={0.9} key="fams">
          <Section id="family" tone="ivory" inner="max-w-3xl" className="h-full">
            <FamiliesPrint p={p} />
          </Section>
        </Page>,
      );
  }

  if (on("rsvp") && p.data.rsvp.enabled) {
    pages.push(
      <Page p={p} key="rsvp">
        <Section id="rsvp" tone="light" className="h-full">
          <RsvpPrint p={p} kicker={t.rsvp} title={t.rsvp} tagClass="wzk-code" />
        </Section>
      </Page>,
    );
  }

  if (on("footer")) {
    pages.push(
      <Page p={p} s={0.85} key="end">
        <MonoFooter {...sp} />
      </Page>,
    );
  }
  return pages;
}
