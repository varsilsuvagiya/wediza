import type { MetadataRoute } from "next";
import { locales } from "@/i18n/routing";
import { localizedPath } from "@/lib/seo";
import { site } from "@/lib/site";

const paths = [
  "/", "/designs", "/invitations", "/websites", "/kankotri", "/animated", "/how-it-works",
  "/pricing", "/about", "/contact", "/faq", "/privacy", "/terms", "/refund-policy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return paths.map((path) => ({
    url: new URL(localizedPath("en", path), site.url).toString(),
    alternates: {
      languages: Object.fromEntries(locales.map((l) => [l, new URL(localizedPath(l, path), site.url).toString()])),
    },
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
