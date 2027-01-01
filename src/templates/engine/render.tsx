import type { ComponentType } from "react";
import type { BaseVariant, ResolvedConfig, SectionKey, SiteLocale, VariantKey, WeddingData } from "./types";
import { siteStrings, type SiteStrings } from "./strings";
import type { SectionProps } from "../sections/shared";
import { Hero } from "../sections/hero";
import { Couple, Family, Invitation, Story, Welcome } from "../sections/content";
import { Countdown, Timeline, Venue } from "../sections/schedule";
import { Contact, Footer, Gallery, Rsvp } from "../sections/media";
import { LanguageBar, SiteControls } from "../sections/live";
import { Intro } from "../sections/intro";
import { Petals } from "../sections/petals";
import { StorybookSite } from "../sections/storybook";
import { DressCode, Rituals, Travel } from "../sections/extras";
import { ToranCountdown, ToranFooter, ToranGallery, ToranHero, ToranInvitation, ToranStory, ToranTimeline } from "../sections/toran";
import { PatolaCountdown, PatolaCouple, PatolaFooter, PatolaGallery, PatolaHero, PatolaInvitation, PatolaTimeline, PatolaVenue } from "../sections/patola/sections";
import { EmeraldCouple, EmeraldFooter, EmeraldGallery, EmeraldHero, EmeraldInvitation, EmeraldStory, EmeraldTimeline, EmeraldVenue } from "../sections/emerald/sections";
import { midnightSections } from "../sections/midnight/registry";
import { ivorySections } from "../sections/ivory/registry";
import { velvetSections } from "../sections/velvet/registry";
import { roseSections } from "../sections/rose/registry";
import { orchidSections } from "../sections/orchid/registry";
import { peonySections } from "../sections/peony/registry";
import { glasshouseSections } from "../sections/glasshouse/registry";
import { lavenderSections } from "../sections/lavender/registry";
import { minimalSections } from "../sections/minimal/registry";
import { terraSections } from "../sections/terra/registry";
import { monoSections } from "../sections/mono/registry";
import { sageSections } from "../sections/sage/registry";
import { SiteNav } from "../sections/site-nav";
import { andaazSections } from "../sections/andaaz/registry";
import { bellissimoSections } from "../sections/bellissimo/registry";
import { cathedralSections } from "../sections/cathedral/registry";
import { dakshinSections } from "../sections/dakshin/registry";
import { vrindavanSections } from "../sections/vrindavan/registry";
import { kesarSections } from "../sections/kesar/registry";
import { palaceSections } from "../sections/palace/registry";
import { garbaSections } from "../sections/garba/registry";
import { timesSections } from "../sections/times/registry";
import { TimesCredit } from "../sections/times/credit";
import { haveliSections } from "../sections/haveli/registry";
import { jannatbagSections } from "../sections/jannatbagh/registry";
import { ayodhyaSections } from "../sections/ayodhya/registry";
import { velvetboxSections } from "../sections/velvetbox/registry";
import { sheeshmahalSections } from "../sections/sheeshmahal/registry";
import { safedrannSections } from "../sections/safedrann/registry";
import { filmySections } from "../sections/filmy/registry";
import { filmyIntroExtra } from "../sections/filmy/content";
import { meenakariSections } from "../sections/meenakari/registry";
import { aarasSections } from "../sections/aaras/registry";
import { gharcholuSections } from "../sections/gharcholu/registry";
import { saptapadiSections } from "../sections/saptapadi/registry";
import { mandvoSections } from "../sections/mandvo/registry";
import { kankavatiSections } from "../sections/kankavati/registry";
import { varghodoSections } from "../sections/varghodo/registry";
import { mameruSections } from "../sections/mameru/registry";
import { mehndiSections } from "../sections/mehndi/registry";
import { rangoliSections } from "../sections/rangoli/registry";
import { patangSections } from "../sections/patang/registry";
import { gajaSections } from "../sections/gaja/registry";
import { mograSections } from "../sections/mogra/registry";
import { agniSections } from "../sections/agni/registry";
import { pithiSections } from "../sections/pithi/registry";
import { morSections } from "../sections/mor/registry";
import { divaSections } from "../sections/diva/registry";
import { kamalSections } from "../sections/kamal/registry";
import { abhlaSections } from "../sections/abhla/registry";
import { babycardSections } from "../sections/babycard/registry";
import { birthcardSections } from "../sections/birthcard/registry";
import { bizcardSections } from "../sections/bizcard/registry";
import { ecardSections } from "../sections/ecard/registry";
import { longDate, safeUrl, siteStyle, tr } from "./style";
import { cn } from "@/lib/utils";

const registry: Record<SectionKey, ComponentType<SectionProps>> = {
  hero: Hero,
  welcome: Welcome,
  couple: Couple,
  story: Story,
  countdown: Countdown,
  timeline: Timeline,
  venue: Venue,
  gallery: Gallery,
  family: Family,
  invitation: Invitation,
  rsvp: Rsvp,
  contact: Contact,
  footer: Footer,
  rituals: Rituals,
  dresscode: DressCode,
  travel: Travel,
};

/** Sections with a dedicated "toran" design; others fall back to the Kesariya design. */
const toranRegistry: Partial<Record<SectionKey, ComponentType<SectionProps>>> = {
  hero: ToranHero,
  invitation: ToranInvitation,
  countdown: ToranCountdown,
  story: ToranStory,
  timeline: ToranTimeline,
  gallery: ToranGallery,
  footer: ToranFooter,
};

/** Sections with a dedicated "patola" design; RSVP, contacts and the rest fall back to Kesariya. */
const patolaRegistry: Partial<Record<SectionKey, ComponentType<SectionProps>>> = {
  hero: PatolaHero,
  invitation: PatolaInvitation,
  couple: PatolaCouple,
  countdown: PatolaCountdown,
  timeline: PatolaTimeline,
  venue: PatolaVenue,
  gallery: PatolaGallery,
  footer: PatolaFooter,
};

/** Sections with a dedicated "emerald" design (Emerald Mahal). */
const emeraldRegistry: Partial<Record<SectionKey, ComponentType<SectionProps>>> = {
  hero: EmeraldHero,
  invitation: EmeraldInvitation,
  couple: EmeraldCouple,
  story: EmeraldStory,
  timeline: EmeraldTimeline,
  venue: EmeraldVenue,
  gallery: EmeraldGallery,
  footer: EmeraldFooter,
};

/** Variants with their own components, and the base design their other sections fall back to. */
const extraVariants: Partial<Record<VariantKey, { sections: Partial<Record<SectionKey, ComponentType<SectionProps>>>; fallback: BaseVariant; /** Templates sharing a base stylesheet (data-family on the root). */ family?: string; /** The template draws its own dock, so the shared music/share buttons are not shown. */ ownChrome?: boolean; /** Drawn after the page (a footer band that sits outside the template's own page sheet). */ after?: ComponentType<{ t: SiteStrings }> }>> = {
  andaaz: { sections: andaazSections, fallback: "gulbahar" },
  bellissimo: { sections: bellissimoSections, fallback: "noor" },
  cathedral: { sections: cathedralSections, fallback: "shwet" },
  dakshin: { sections: dakshinSections, fallback: "gulbahar" },
  vrindavan: { sections: vrindavanSections, fallback: "gulbahar" },
  kesar: { sections: kesarSections, fallback: "gulbahar" },
  palace: { sections: palaceSections, fallback: "shwet", ownChrome: true },
  garba: { sections: garbaSections, fallback: "shwet", family: "culture", ownChrome: true },
  haveli: { sections: haveliSections, fallback: "shwet", family: "culture", ownChrome: true },
  jannatbagh: { sections: jannatbagSections, fallback: "shwet", family: "culture", ownChrome: true },
  ayodhya: { sections: ayodhyaSections, fallback: "shwet", family: "culture", ownChrome: true },
  velvetbox: { sections: velvetboxSections, fallback: "shwet", family: "culture", ownChrome: true },
  sheeshmahal: { sections: sheeshmahalSections, fallback: "shwet", family: "culture", ownChrome: true },
  safedrann: { sections: safedrannSections, fallback: "shwet", family: "culture", ownChrome: true },
  filmy: { sections: filmySections, fallback: "shwet", ownChrome: true },
  meenakari: { sections: meenakariSections, fallback: "shwet", ownChrome: true },
  aaras: { sections: aarasSections, fallback: "shwet", ownChrome: true },
  gharcholu: { sections: gharcholuSections, fallback: "shwet", ownChrome: true },
  saptapadi: { sections: saptapadiSections, fallback: "shwet", ownChrome: true },
  mandvo: { sections: mandvoSections, fallback: "shwet", ownChrome: true },
  kankavati: { sections: kankavatiSections, fallback: "shwet", ownChrome: true },
  varghodo: { sections: varghodoSections, fallback: "shwet", ownChrome: true },
  mameru: { sections: mameruSections, fallback: "shwet", ownChrome: true },
  mehndi: { sections: mehndiSections, fallback: "shwet", ownChrome: true },
  rangoli: { sections: rangoliSections, fallback: "shwet", ownChrome: true },
  patang: { sections: patangSections, fallback: "shwet", ownChrome: true },
  gaja: { sections: gajaSections, fallback: "shwet", ownChrome: true },
  mogra: { sections: mograSections, fallback: "shwet", ownChrome: true },
  agni: { sections: agniSections, fallback: "shwet", ownChrome: true },
  pithi: { sections: pithiSections, fallback: "shwet", ownChrome: true },
  mor: { sections: morSections, fallback: "shwet", ownChrome: true },
  diva: { sections: divaSections, fallback: "shwet", ownChrome: true },
  kamal: { sections: kamalSections, fallback: "shwet", ownChrome: true },
  abhla: { sections: abhlaSections, fallback: "shwet", ownChrome: true },
  ecard: { sections: ecardSections, fallback: "shwet" },
  babycard: { sections: babycardSections, fallback: "shwet" },
  bizcard: { sections: bizcardSections, fallback: "shwet" },
  birthcard: { sections: birthcardSections, fallback: "shwet" },
  times: { sections: timesSections, fallback: "shwet", ownChrome: true, after: TimesCredit },
  toran: { sections: toranRegistry, fallback: "kesariya" },
  patola: { sections: patolaRegistry, fallback: "kesariya" },
  emerald: { sections: emeraldRegistry, fallback: "shwet" },
  midnight: { sections: midnightSections, fallback: "noor" },
  ivory: { sections: ivorySections, fallback: "shwet" },
  velvet: { sections: velvetSections, fallback: "shwet" },
  rose: { sections: roseSections, fallback: "shwet" },
  orchid: { sections: orchidSections, fallback: "shwet" },
  peony: { sections: peonySections, fallback: "shwet" },
  glasshouse: { sections: glasshouseSections, fallback: "shwet" },
  lavender: { sections: lavenderSections, fallback: "shwet" },
  minimal: { sections: minimalSections, fallback: "shwet" },
  terra: { sections: terraSections, fallback: "shwet" },
  mono: { sections: monoSections, fallback: "shwet" },
  sage: { sections: sageSections, fallback: "shwet" },
};

function sectionFor(key: SectionKey, variant: VariantKey): { Section: ComponentType<SectionProps>; base: BaseVariant } {
  const extra = extraVariants[variant];
  if (extra) return { Section: extra.sections[key] ?? registry[key], base: extra.fallback };
  return { Section: registry[key], base: variant as BaseVariant };
}

/**
 * Template Configuration + Wedding Data + Customisation (already merged into `config`)
 * = rendered wedding site. Server-renderable; only the countdown is a client component.
 * Sections with no data render nothing.
 */
/**
 * Tiled diagonal text over the whole site, for sample and unpaid-proof pages. Sits above the content
 * with pointer-events off, so the page stays usable but screenshots are marked.
 */
function Watermark({ text }: { text: string }) {
  const [label, ref] = text.replace(/[<>&"']/g, "").split("\n");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><text x="160" y="100" text-anchor="middle" dominant-baseline="middle" transform="rotate(-30 160 100)" font-family="Georgia, serif" font-size="22" letter-spacing="4" fill="rgba(0,0,0,0.11)">${label}</text>${ref ? `<text x="160" y="126" text-anchor="middle" dominant-baseline="middle" transform="rotate(-30 160 100)" font-family="Georgia, serif" font-size="12" letter-spacing="2" fill="rgba(0,0,0,0.11)">${ref}</text>` : ""}</svg>`;
  return (
    <div
      aria-hidden
      data-watermark
      className="pointer-events-none fixed inset-0 z-[2147483000] select-none mix-blend-multiply print:block"
      style={{ backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`, backgroundRepeat: "repeat" }}
    />
  );
}

export function WeddingSite({ config, data, locale, mode, live, watermark, demo }: { config: ResolvedConfig; data: WeddingData; locale: SiteLocale; mode: "preview" | "live"; live?: SectionProps["live"]; watermark?: string; /** The public sample page: templates may show demo-only extras (Royal Palace: the style bar). */ demo?: boolean }) {
  const t = siteStrings(locale);
  const pattern = config.background.pattern !== "none" ? `w-pattern-${config.background.pattern}` : undefined;
  const music = safeUrl(data.music?.url);

  return (
    <div lang={locale} className={cn("w-site relative min-h-dvh overflow-x-hidden", pattern)} style={siteStyle(config)} data-template={config.base} data-family={extraVariants[config.base as VariantKey]?.family} data-look={config.look} data-label-case={config.typography.labelCase} data-motion={config.motion.preset}>
      {config.background.frame === "border" && <div className="pointer-events-none fixed inset-3 z-10 border border-[var(--w-line)]" aria-hidden />}
      {config.background.frame === "double" && (
        <div className="pointer-events-none fixed inset-2.5 z-10 border-2 border-[var(--w-accent2)] outline outline-1 -outline-offset-[7px] outline-[var(--w-accent)] opacity-60" aria-hidden />
      )}
      {config.motion.intro !== "none" && config.base !== "andaaz" && (
        <Intro
          kind={config.motion.intro}
          locale={locale}
          groom={tr(data.groom.name, locale)}
          bride={tr(data.bride.name, locale)}
          date={longDate(data.date, locale)}
          isoDate={data.date ?? undefined}
          brideFirst={data.brideFirst}
          extra={config.base === "filmy" ? filmyIntroExtra(data, locale) : undefined}
          label={{ open: t.openInvitation, and: t.and, tapSeal: t.tapSeal, tapInvite: t.tapInvite, youAreInvited: t.youAreInvited, tapUnfold: t.tapUnfold, enter: t.enterMahal, skip: t.skipIntro }}
          storageKey={`wz-intro-${live?.slug ?? "preview"}`}
          alwaysShow={mode === "preview"}
        />
      )}
      {config.motion.preset === "petals" && <Petals />}
      {config.nav && config.layout !== "storybook" && (
        <SiteNav
          monogram={`${Array.from(tr(data.groom.name, locale))[0] ?? ""}${Array.from(tr(data.bride.name, locale))[0] ?? ""}`}
          labels={{ menu: t.menu, close: t.closeMenu }}
          items={[
            { id: "invitation", label: t.theInvitation },
            { id: "countdown", label: t.saveTheDate },
            { id: "story", label: t.ourStory },
            { id: "timeline", label: t.events },
            { id: "dresscode", label: t.dressTitle },
            { id: "rituals", label: t.ritualsTitle },
            { id: "travel", label: t.travelTitle },
            { id: "gallery", label: t.gallery },
            { id: "rsvp", label: t.rsvp },
            { id: "contact", label: t.contact },
          ]}
        />
      )}
      {config.layout === "storybook" ? (
        <main className="relative">
          <StorybookSite config={config} data={data} locale={locale} t={t} live={live} />
        </main>
      ) : (
      <main className={cn("relative", config.nav && "pt-14")}>
        {config.sections
          .filter((s) => s.enabled)
          .map((s) => {
            const { Section, base } = sectionFor(s.key, s.variant);
            return <Section key={s.key} variant={base} data={data} locale={locale} t={t} config={config} mode={mode} live={live} demo={demo} />;
          })}
      </main>
      )}
      {(() => { const After = extraVariants[config.base as VariantKey]?.after; return After ? <After t={t} /> : null; })()}
      {live && <LanguageBar languages={live.languages} current={locale} label={t.language} />}
      {watermark && <Watermark text={watermark} />}
      {!extraVariants[config.base as VariantKey]?.ownChrome && <SiteControls music={music} shareUrl={config.base === "andaaz" ? null : live?.url ?? null} shareText={[tr(data.groom.name, locale), tr(data.bride.name, locale)].filter(Boolean).join(` ${t.and} `)} t={t} />}
    </div>
  );
}
