import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { routing, type Locale } from "@/i18n/routing";
import { site } from "@/lib/site";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { ContentGuard } from "@/components/content-guard";
import { Suspense } from "react";
import { NavProgress } from "@/components/ui/nav-progress";
import { appFontPreloads } from "@/fonts/preload";
import "@/fonts/app.css";
import "../globals.css";


export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(site.url),
    title: { default: t("title"), template: `%s · ${site.name}` },
    description: t("description"),
  };
}

export const viewport: Viewport = { themeColor: "#f8f3ea" };

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale as Locale);
  const messages = await getMessages();

  return (
    <html lang={locale} className="fonts-site">
      {/* suppressHydrationWarning: browser extensions inject attributes into <body> before React hydrates. */}
      <body suppressHydrationWarning className="flex min-h-dvh flex-col">
        <Suspense fallback={null}><NavProgress /></Suspense>
        {/* React hoists these into <head>: hero fonts start downloading before the CSS is parsed. */}
        {appFontPreloads.map((href) => (
          <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
        ))}
        <ContentGuard />
        {/* Only namespaces used by client components (site-header: "nav"). Sending everything adds ~200KB to every page. */}
        <NextIntlClientProvider messages={{ nav: messages.nav }}>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-ivory">
            Skip to content
          </a>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
