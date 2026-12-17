import type { Metadata } from "next";
import { locales, routing, type Locale } from "@/i18n/routing";
import { site } from "@/lib/site";

/** Every marketing page (app/[locale]/**), without locale prefix. The sitemap lists each for en, gu and hi. */
export const marketingPaths = [
  "/", "/designs", "/invitations", "/websites", "/kankotri", "/animated", "/how-it-works",
  "/pricing", "/about", "/contact", "/faq", "/privacy", "/terms", "/refund-policy",
];

/** Never crawled: admin, API, token links, print pages, payment callback, guest sites, template demos, media. */
export const disallowedPaths = ["/admin", "/api", "/f/", "/p/", "/print/", "/pay/", "/w/", "/demo/", "/preview/", "/media/"];

/** Localized path with "as-needed" prefix: /about (en), /gu/about. */
export function localizedPath(locale: Locale, path: string): string {
  const clean = path === "/" ? "" : path;
  return locale === routing.defaultLocale ? clean || "/" : `/${locale}${clean}`;
}

/** Page metadata with canonical URL and hreflang alternates. */
export function pageMetadata({
  locale,
  path,
  title,
  description,
}: {
  locale: Locale;
  path: string;
  title?: string;
  description: string;
}): Metadata {
  const languages = Object.fromEntries(locales.map((l) => [l, localizedPath(l, path)]));
  return {
    // Omit title when not given so the layout's default title applies (an explicit undefined clears it).
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: localizedPath(locale, path),
      languages: { ...languages, "x-default": localizedPath(routing.defaultLocale, path) },
    },
    openGraph: {
      title: title ? `${title} · ${site.name}` : site.name,
      description,
      url: localizedPath(locale, path),
      siteName: site.name,
      locale: { en: "en_IN", gu: "gu_IN", hi: "hi_IN" }[locale],
      type: "website",
    },
    // The image comes from app/[locale]/opengraph-image.tsx; Twitter/X reuses it.
    twitter: { card: "summary_large_image", title: title ? `${title} · ${site.name}` : site.name, description },
  };
}

/** Metadata from a message namespace that has `title` and `lede` keys. */
export async function namespaceMetadata(locale: string, path: string, namespace: string): Promise<Metadata> {
  const { getTranslations } = await import("next-intl/server");
  const t = await getTranslations({ locale, namespace });
  return pageMetadata({ locale: locale as Locale, path, title: t("title"), description: t("lede") });
}
