import type { ReactNode } from "react";
import type { KankotriPagesProps } from "../extension";
import { eventDateParts, safeUrl, tr } from "../../engine/style";
import { siteStrings } from "../../engine/strings";
import { FamiliesPrint, PRINT_COPY, QrPlate, RsvpPrint, StaticPage, chunk, printPhotos, sectionOn, sectionProps } from "../kankotri-static-kit";
import { ArchPhoto } from "./art";
import { Event, Portrait, Section, TerraFamily, TerraFooter, TerraStory, TerraVenue, Title, names } from "./kankotri-static";
import { dotDate, terraStrings } from "./strings";

/**
 * Terra Modern "full invitation": the website's own section components (static print port in kankotri-static.tsx,
 * the 559 px page a phone shows), one portrait / celebration / four arches of photos per page. The countdown is printed
 * as the date, the directions button as the map QR, the RSVP form as the reply-by date + QR + contacts.
 */

type Pp = KankotriPagesProps;

const FILL = `.kr .tk-fill>section,.kr .tk-fill>footer{height:100%;display:flex;flex-direction:column;justify-content:center}.kr .tk-fill>section>div.relative{width:100%}.kr .tk-fill>footer>div.relative{width:100%}`;

function Page({ p, s = 1, children }: { p: Pp; s?: number; children: ReactNode }) {
  return (
    <StaticPage p={p} tpl="terra" s={s}>
      <style>{FILL}</style>
      <div className="tk-fill" style={{ height: "100%" }}>
        {children}
      </div>
    </StaticPage>
  );
}

export function terraPages(p: Pp, cover: ReactNode): ReactNode[] {
  const sp = sectionProps(p);
  const s = terraStrings[p.locale];
  const t = siteStrings(p.locale);
  const c = PRINT_COPY[p.locale];
  const { groom, bride } = names(sp);
  const pages: ReactNode[] = [cover];
  const on = (k: string) => sectionOn(p, k);

  if (on("couple")) {
    const people = [
      { person: p.data.bride, name: bride, who: s.bride, of: s.daughterOf, art: "golden" as const, tall: true },
      { person: p.data.groom, name: groom, who: s.groom, of: s.sonOf, art: "arcade" as const },
    ];
    people.forEach((x, i) =>
      pages.push(
        <Page p={p} s={0.82} key={`couple${i}`}>
          <Section id="couple" tone="limestone" className="h-full !py-12">
            {i === 0 && <Title label={s.artOf} title={s.harmony} />}
            <div className={i === 0 ? "mt-10" : ""}>
              <Portrait p={sp} {...x} />
            </div>
          </Section>
        </Page>,
      ),
    );
    const together = safeUrl(p.data.heroImage);
    if (together)
      pages.push(
        <Page p={p} key="together">
          <Section id="couple" tone="limestone" className="h-full">
            <ArchPhoto src={together} alt={`${bride} & ${groom}`} fallback="arch" className="mx-auto aspect-[4/5] w-full rounded-t-[50%]" />
          </Section>
        </Page>,
      );
  }

  if (on("story") && (tr(p.data.story, p.locale) || (p.data.storyMilestones?.length ?? 0) > 0)) {
    const ms = p.data.storyMilestones ?? [];
    const parts = ms.length <= 2 ? [ms] : chunk(ms, Math.ceil(ms.length / Math.ceil(ms.length / 2)));
    parts.forEach((part, i) =>
      pages.push(
        <Page p={p} s={0.85} key={`story${i}`}>
          <TerraStory {...sp} data={{ ...p.data, story: i === 0 ? p.data.story : { en: "", gu: "", hi: "" }, storyMilestones: part }} />
        </Page>,
      ),
    );
  }

  if (on("countdown") && p.data.date) {
    const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt);
    const d = eventDateParts(ceremony?.startsAt ?? `${p.data.date}T00:00:00+05:30`, p.locale);
    pages.push(
      <Page p={p} key="date">
        <Section id="countdown" tone="terracotta" className="h-full">
          <div className="wzt-sun pointer-events-none absolute -inset-x-1/4 inset-y-0 opacity-60" aria-hidden />
          <div className="relative text-center">
            <p className="wzt-meta !text-[#F7F1E7]">{s.countdown}</p>
            <h2 className="w-display wzt-break mx-auto mt-5 max-w-3xl text-[calc(clamp(2.2rem,27.95px,3.8rem)*var(--w-scale))] leading-[1.08]">{s.untilArch}</h2>
            <p className="w-display wzt-num mt-4 text-xl text-[#F7F1E7]/90">{dotDate(p.data.date)}</p>
            <p className="w-display mt-14 text-[2.2rem] leading-tight italic">{d?.weekday}</p>
            <p className="w-display mt-2 text-[3.2rem] leading-[1.05]">{d?.date}</p>
            {ceremony && d && <p className="wzt-meta mt-6 !text-[#F7F1E7]">{d.time}</p>}
          </div>
        </Section>
      </Page>,
    );
  }

  if (on("timeline")) {
    p.data.events.forEach((e, i) =>
      pages.push(
        <Page p={p} s={i === 0 ? 0.78 : 0.85} key={`ev${e.id}`}>
          <Section id="timeline" className="h-full !py-12">
            {i === 0 && <Title label={t.programme} title={s.celebrations} align="center" className="mb-10" />}
            <Event e={e} p={sp} i={i} />
          </Section>
        </Page>,
      ),
    );
  }

  if (on("venue") && p.data.venue?.name) {
    const mapQr = p.mapQrSvg ? (
      <div className="mt-8">
        <QrPlate svg={p.mapQrSvg} size={104} />
        <p className="wzt-meta mt-3">{c.scanMap}</p>
      </div>
    ) : null;
    pages.push(
      <Page p={p} s={0.85} key="venue">
        <TerraVenue {...sp} mapQr={mapQr} />
      </Page>,
    );
  }

  if (on("gallery")) {
    chunk(printPhotos(p), 4).forEach((part, i) =>
      pages.push(
        <Page p={p} s={0.9} key={`gal${i}`}>
          <Section id="gallery" tone="limestone" className="h-full">
            {i === 0 && <Title label={t.gallery} title={s.moments} className="mb-12" />}
            <div className="grid grid-cols-2 gap-3">
              {part.map((ph, j) => (
                <ArchPhoto key={j} src={ph.src} alt={ph.alt} fallback="arch" className={`aspect-[3/4] rounded-t-[50%] ${j % 2 ? "mt-6" : ""}`} />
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
        <TerraFamily {...sp} data={{ ...p.data, families: [] }} />
      </Page>,
    );
    if (p.data.families.length > 0)
      pages.push(
        <Page p={p} s={0.9} key="fams">
          <Section id="family" tone="limestone" inner="max-w-3xl" className="h-full">
            <div className="wzt-linen relative rounded-t-[999px] border border-[var(--w-bronze)] px-6 pt-24 pb-16">
              <FamiliesPrint p={p} />
            </div>
          </Section>
        </Page>,
      );
  }

  if (on("rsvp") && p.data.rsvp.enabled) {
    pages.push(
      <Page p={p} key="rsvp">
        <Section id="rsvp" tone="plaster" className="h-full">
          <RsvpPrint p={p} kicker={t.rsvp} title={t.rsvp} tagClass="wzt-meta" />
        </Section>
      </Page>,
    );
  }

  if (on("footer")) {
    pages.push(
      <Page p={p} s={0.8} key="end">
        <TerraFooter {...sp} />
      </Page>,
    );
  }
  return pages;
}
