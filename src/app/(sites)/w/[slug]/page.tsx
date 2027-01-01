import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteSkeleton } from "@/components/ui/skeleton";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getPublishedSite, isExpired, isUnlocked, type PublishedSite } from "@/features/site/published";
import { siteDataForRender } from "@/features/site/render-data";
import { WeddingSite } from "@/templates/engine/render";
import { longDate, siteStyle, tr } from "@/templates/engine/style";
import { isBirthcard } from "@/templates/sections/birthcard/keys";
import { birthcardStrings } from "@/templates/sections/birthcard/strings";
import { siteStrings } from "@/templates/engine/strings";
import { siteLocales, type SiteLocale } from "@/templates/engine/types";
import { site as siteConfig } from "@/lib/site";
import { UnlockForm } from "./unlock-form";

export async function generateMetadata({ params }: PageProps<"/w/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site) return { title: "Wediza", robots: { index: false } };
  const { data, primary, config } = site.snapshot;
  const title = isBirthcard(config.base)
    ? birthcardStrings[primary].card // the baby's name is never shown
    : [tr(data.groom.name, primary), tr(data.bride.name, primary)].filter(Boolean).join(" & ") || "Wediza";
  // Password-protected sites reveal nothing beyond the names in link previews.
  const description = site.visibility === "password" ? siteStrings(primary).invite : `${longDate(data.date, primary)} · ${tr(data.city, primary)}`;
  return {
    title,
    description,
    alternates: { canonical: `/w/${slug}` },
    // Guest sites are never indexed, whatever their visibility: they carry family names, dates and venues.
    robots: { index: false, follow: false },
    openGraph: { title, description, url: `${siteConfig.url}/w/${slug}`, type: "website", siteName: "Wediza" },
  };
}

/**
 * Streams after the static shell (Cache Components), so unknown slugs render the not-found UI
 * with status 200 plus an automatic `noindex` meta tag. See Next docs "loading › Status codes".
 */
export default function WeddingPage(props: PageProps<"/w/[slug]">) {
  return (
    <Suspense fallback={<SiteSkeleton />}>
      <Wedding {...props} />
    </Suspense>
  );
}

async function Wedding({ params, searchParams }: PageProps<"/w/[slug]">) {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  if (!site) notFound();

  const sp = await searchParams;
  const { snapshot } = site;
  const requested = String(sp.lang);
  const locale: SiteLocale =
    (siteLocales as readonly string[]).includes(requested) && snapshot.languages.includes(requested as SiteLocale) ? (requested as SiteLocale) : snapshot.primary;

  await connection(); // expiry and the unlock cookie are request-time checks
  if (isExpired(site)) return <Notice site={site} locale={locale} kind="expired" />;
  if (!(await isUnlocked(site))) return <Notice site={site} locale={locale} kind="locked" />;

  return <WeddingSite config={snapshot.config} data={await siteDataForRender(site)} locale={locale} mode="live" live={{ slug: site.slug, url: `${siteConfig.url}/w/${site.slug}`, languages: snapshot.languages }} />;
}

/** Expired or password pages, styled with the wedding's own palette. */
function Notice({ site, locale, kind }: { site: PublishedSite; locale: SiteLocale; kind: "expired" | "locked" }) {
  const t = siteStrings(locale);
  const { config, data } = site.snapshot;
  return (
    <div lang={locale} className="w-site grid min-h-dvh place-items-center px-6 text-center" style={siteStyle(config)}>
      <div className="max-w-sm">
        <p className="w-script text-5xl text-[var(--w-accent)]">
          {[tr(data.groom.name, locale), tr(data.bride.name, locale)].filter(Boolean).join(` ${t.and} `)}
        </p>
        <h1 className="w-display mt-8 text-3xl">{kind === "expired" ? t.unavailableTitle : t.protectedTitle}</h1>
        <p className="w-muted mt-3">{kind === "expired" ? t.unavailableBody : t.protectedBody}</p>
        {kind === "locked" && <UnlockForm slug={site.slug} t={{ password: t.password, unlock: t.unlock, wrongPassword: t.wrongPassword, tooMany: t.tooMany }} />}
      </div>
    </div>
  );
}
