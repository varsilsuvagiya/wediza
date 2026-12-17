import type { MetadataRoute } from "next";
import { locales, routing, type Locale } from "@/i18n/routing";
import { localizedPath, marketingPaths } from "@/lib/seo";
import { site } from "@/lib/site";

/** Each marketing page is listed once per locale, with hreflang alternates (en, gu, hi, x-default). */
const abs = (locale: Locale, path: string) => new URL(localizedPath(locale, path), site.url).toString();

export default function sitemap(): MetadataRoute.Sitemap {
  return marketingPaths.flatMap((path) => {
    const languages = {
      ...Object.fromEntries(locales.map((l) => [l, abs(l, path)])),
      "x-default": abs(routing.defaultLocale, path),
    };
    return locales.map((locale) => ({
      url: abs(locale, path),
      alternates: { languages },
      changeFrequency: "monthly" as const,
      priority: path === "/" ? 1 : 0.7,
    }));
  });
}
