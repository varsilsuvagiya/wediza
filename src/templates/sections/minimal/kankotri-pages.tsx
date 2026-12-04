import type { ReactNode } from "react";
import type { KankotriPagesProps } from "../extension";
import { eventDateParts, tr } from "../../engine/style";
import { siteStrings } from "../../engine/strings";
import { FamiliesPrint, PRINT_COPY, QrPlate, RsvpPrint, StaticPage, chunk, printPhotos, sectionOn, sectionProps } from "../kankotri-static-kit";
import { Plate } from "./art";
import { Event, Head, MinimalFamily, MinimalFooter, MinimalStory, MinimalVenue, Profile, Section, names } from "./kankotri-static";
import { dotDate, minimalStrings, num } from "./strings";

/**
 * Minimal Editorial "full invitation": the website's own section components (static print port in kankotri-static.tsx,
 * the 559 px page a phone shows), one profile / event / four plates per page. The countdown is printed as the date,
 * the directions button as the map QR, the RSVP form as the reply-by date + QR + contacts.
 */

type Pp = KankotriPagesProps;

/** The website widens the margins with the viewport; a print page keeps the phone margins at every size. */
export const MINIMAL_CSS = `.kr .wzm-wrap{padding-inline:1.5rem}.kr .mk-fill>section,.kr .mk-fill>footer{height:100%;display:flex;flex-direction:column;justify-content:center}.kr .mk-fill>footer{padding-top:0}`;

function Page({ p, s = 1, children }: { p: Pp; s?: number; children: ReactNode }) {
  return (
    <StaticPage p={p} tpl="minimal" s={s} css={MINIMAL_CSS}>
      <div className="mk-fill" style={{ height: "100%" }}>
        {children}
      </div>
    </StaticPage>
  );
}

export function minimalPages(p: Pp, cover: ReactNode): ReactNode[] {
  const sp = sectionProps(p);
  const s = minimalStrings[p.locale];
  const t = siteStrings(p.locale);
  const c = PRINT_COPY[p.locale];
  const { groom, bride } = names(sp);
  const pages: ReactNode[] = [cover];
  const on = (k: string) => sectionOn(p, k);

  if (on("couple")) {
    const people = [
      { person: p.data.bride, name: bride, who: s.bride, of: s.daughterOf, n: 1 },
      { person: p.data.groom, name: groom, who: s.groom, of: s.sonOf, n: 2, flip: true },
    ];
    people.forEach((x, i) =>
      pages.push(
        <Page p={p} s={0.9} key={`couple${i}`}>
          <Section id="couple" n={2} label={s.couple} className="!py-14">
            {i === 0 && <Head n={2} label={s.couple} />}
            <div className={i === 0 ? "mt-12" : ""}>
              <Profile p={sp} {...x} />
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
          <MinimalStory {...sp} data={{ ...p.data, story: i === 0 ? p.data.story : { en: "", gu: "", hi: "" }, storyMilestones: part }} />
        </Page>,
      ),
    );
  }

  if (on("countdown") && p.data.date) {
    const ceremony = p.data.events.find((e) => e.kind === "ceremony" && e.startsAt);
    const d = eventDateParts(ceremony?.startsAt ?? `${p.data.date}T00:00:00+05:30`, p.locale);
    pages.push(
      <Page p={p} key="date">
        <Section id="countdown" n={4} label={s.countdown}>
          <p className="wzm-meta">
            {num(4)} &nbsp; {s.countdown}
          </p>
          <h2 className="w-display mt-6 text-[calc(clamp(2.2rem,24.60px,3.6rem)*var(--w-scale))] leading-[1.05] font-light italic">{s.untilWedding}</h2>
          <p className="w-display wzm-num mt-4 text-xl text-[var(--w-muted)]">{dotDate(p.data.date)}</p>
          <div className="mt-14 border-t border-[var(--w-line-strong)] pt-8">
            <p className="w-display text-[2.2rem] leading-tight italic font-light">{d?.weekday}</p>
            <p className="w-display mt-2 text-[3.4rem] leading-[1] font-light tracking-[-0.02em]">{d?.date}</p>
            {ceremony && d && <p className="wzm-meta mt-6">{d.time}</p>}
          </div>
        </Section>
      </Page>,
    );
  }

  if (on("timeline")) {
    p.data.events.forEach((e, i) =>
      pages.push(
        <Page p={p} s={0.95} key={`ev${e.id}`}>
          <Section id="timeline" n={5} label={s.programme} tone="ivory" className="!py-12">
            {i === 0 && <Head n={5} label={s.programme} title={s.scheduleTitle} className="mb-10" />}
            <ol className="border-b border-[var(--w-line-strong)]">
              <Event e={e} p={sp} i={i} />
            </ol>
          </Section>
        </Page>,
      ),
    );
  }

  if (on("venue") && p.data.venue?.name) {
    const mapQr = p.mapQrSvg ? (
      <div className="mt-8">
        <QrPlate svg={p.mapQrSvg} size={104} />
        <p className="wzm-meta mt-3">{c.scanMap}</p>
      </div>
    ) : null;
    pages.push(
      <Page p={p} s={0.85} key="venue">
        <MinimalVenue {...sp} mapQr={mapQr} />
      </Page>,
    );
  }

  if (on("gallery")) {
    chunk(printPhotos(p), 4).forEach((part, i) =>
      pages.push(
        <Page p={p} s={0.9} key={`gal${i}`}>
          <Section id="gallery" n={7} label={s.gallery}>
            {i === 0 && <Head n={7} label={s.gallery} title={<span className="italic">{t.gallery}</span>} className="mb-12" />}
            <div className="grid grid-cols-2 gap-3">
              {part.map((ph, j) => (
                <Plate key={j} src={ph.src} alt={ph.alt} className={`aspect-[3/4] ${j % 2 ? "mt-6" : ""}`} />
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
        <MinimalFamily {...sp} data={{ ...p.data, families: [] }} />
      </Page>,
    );
    if (p.data.families.length > 0)
      pages.push(
        <Page p={p} s={0.9} key="fams">
          <Section id="family" n={8} label={s.invitation} tone="ivory">
            <div className="mx-auto max-w-3xl border border-[var(--w-line-strong)] bg-[var(--w-bg)] px-6 py-16">
              <FamiliesPrint p={p} />
            </div>
          </Section>
        </Page>,
      );
  }

  if (on("rsvp") && p.data.rsvp.enabled) {
    pages.push(
      <Page p={p} key="rsvp">
        <Section id="rsvp" n={9} label={t.rsvp}>
          <RsvpPrint p={p} kicker={t.rsvp} title={<span className="italic">{t.rsvp}</span>} tagClass="wzm-meta" />
        </Section>
      </Page>,
    );
  }

  if (on("footer")) {
    pages.push(
      <Page p={p} s={0.9} key="end">
        <MinimalFooter {...sp} />
      </Page>,
    );
  }
  return pages;
}
