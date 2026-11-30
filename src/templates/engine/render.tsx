import type { ComponentType } from "react";
import type { ResolvedConfig, SectionKey, SiteLocale, WeddingData } from "./types";
import { siteStrings } from "./strings";
import type { SectionProps } from "../sections/shared";
import { Hero } from "../sections/hero";
import { Couple, Family, Invitation, Story, Welcome } from "../sections/content";
import { Countdown, Timeline, Venue } from "../sections/schedule";
import { Contact, Footer, Gallery, Rsvp } from "../sections/media";
import { LanguageBar, SiteControls } from "../sections/live";
import { Intro } from "../sections/intro";
import { Petals } from "../sections/petals";
import { StorybookSite } from "../sections/storybook";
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
};

/**
 * Template Configuration + Wedding Data + Customisation (already merged into `config`)
 * = rendered wedding site. Server-renderable; only the countdown is a client component.
 * Sections with no data render nothing.
 */
export function WeddingSite({ config, data, locale, mode, live }: { config: ResolvedConfig; data: WeddingData; locale: SiteLocale; mode: "preview" | "live"; live?: SectionProps["live"] }) {
  const t = siteStrings(locale);
  const pattern = config.background.pattern !== "none" ? `w-pattern-${config.background.pattern}` : undefined;

  return (
    <div lang={locale} className={cn("w-site relative min-h-dvh overflow-x-hidden", pattern)} style={siteStyle(config)} data-label-case={config.typography.labelCase} data-motion={config.motion.preset}>
      {config.background.frame === "border" && <div className="pointer-events-none fixed inset-3 z-10 border border-[var(--w-line)]" aria-hidden />}
      {config.background.frame === "double" && (
        <div className="pointer-events-none fixed inset-2.5 z-10 border-2 border-[var(--w-accent2)] outline outline-1 -outline-offset-[7px] outline-[var(--w-accent)] opacity-60" aria-hidden />
      )}
      {config.motion.intro !== "none" && (
        <Intro
          kind={config.motion.intro}
          groom={tr(data.groom.name, locale)}
          bride={tr(data.bride.name, locale)}
          date={longDate(data.date, locale)}
          label={{ open: t.openInvitation, and: t.and, tapSeal: t.tapSeal }}
          storageKey={`wz-intro-${live?.slug ?? "preview"}`}
          alwaysShow={mode === "preview"}
        />
      )}
      {config.motion.preset === "petals" && <Petals />}
      {config.layout === "storybook" ? (
        <main className="relative">
          <StorybookSite config={config} data={data} locale={locale} t={t} live={live} />
        </main>
      ) : (
      <main className="relative">
        {config.sections
          .filter((s) => s.enabled)
          .map((s) => {
            const Section = registry[s.key];
            return <Section key={s.key} variant={s.variant} data={data} locale={locale} t={t} config={config} mode={mode} live={live} />;
          })}
      </main>
      )}
      {live && <LanguageBar languages={live.languages} current={locale} label={t.language} />}
      <SiteControls music={safeUrl(data.music?.url)} shareUrl={live?.url ?? null} shareText={`${tr(data.groom.name, locale)} ${t.and} ${tr(data.bride.name, locale)}`} t={t} />
    </div>
  );
}
