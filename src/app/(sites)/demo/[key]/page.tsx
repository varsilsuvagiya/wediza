import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteSkeleton } from "@/components/ui/skeleton";
import { notFound } from "next/navigation";
import { WeddingSite } from "@/templates/engine/render";
import { resolveConfig } from "@/templates/engine/resolve";
import { looks, siteLocales, themeKeys, type Look, type SiteLocale, type ThemeKey } from "@/templates/engine/types";
import { hiddenBabycards, isBabycard } from "@/templates/sections/babycard/keys";
import { hiddenBirthcards, isBirthcard } from "@/templates/sections/birthcard/keys";
import { hiddenBizcards, isBizcard } from "@/templates/sections/bizcard/keys";
import { hiddenEcards, isEcard } from "@/templates/sections/ecard/keys";
import { getAdmin } from "@/lib/auth";
import { themeLookup } from "@/templates/registry.server";
import { themeMeta } from "@/templates/themes";
import { sampleForTheme } from "@/templates/sample";

const isHidden = (key: string) => hiddenEcards.includes(key) || hiddenBabycards.includes(key) || hiddenBizcards.includes(key) || hiddenBirthcards.includes(key);

function demoThemeKey(key: string): string {
  return key === "andaaz-" ? "andaaz" : key;
}

export async function generateMetadata({ params }: PageProps<"/demo/[key]">): Promise<Metadata> {
  const { key } = await params;
  const meta = isHidden(key) ? undefined : themeMeta[demoThemeKey(key) as ThemeKey];
  return {
    title: meta ? `${meta.name} · Sample invitation · Wediza` : "Wediza",
    description: meta ? `A live sample of the ${meta.name} (${meta.style}) ${isEcard(key) ? "engagement eCard by Wediza, with sample names" : isBabycard(key) ? "baby shower eCard by Wediza, with sample names" : isBizcard(key) ? "grand opening eCard by Wediza, with a sample business" : isBirthcard(key) ? "birth announcement eCard by Wediza, with sample names" : "wedding invitation website by Wediza, with sample names and functions"}.` : undefined,
    robots: { index: false, follow: true },
  };
}

export default function DemoPage(props: PageProps<"/demo/[key]">) {
  return (
    <Suspense fallback={<SiteSkeleton />}>
      <Demo {...props} />
    </Suspense>
  );
}

/** Public sample invitation for each house design (sample data only, no customer data). */
async function Demo({ params, searchParams }: PageProps<"/demo/[key]">) {
  const { key: requestedKey } = await params;
  const key = demoThemeKey(requestedKey);
  if (!(themeKeys as readonly string[]).includes(key)) notFound();
  // Cards waiting for approval: only a signed-in admin (or local development) may open the sample.
  if (isHidden(key) && process.env.NODE_ENV === "production" && !(await getAdmin())) notFound();
  const sp = await searchParams;
  const locale = (siteLocales as readonly string[]).includes(String(sp.lang)) ? (sp.lang as SiteLocale) : "en";
  // Royal Palace has four looks; ?style=minimal etc. picks one (the style bar of the demo changes it live).
  const look = key === "palace" && (looks as readonly string[]).includes(String(sp.style)) ? (sp.style as Look) : undefined;
  const config = resolveConfig(key as ThemeKey, look ? { look } : {}, await themeLookup());
  const data = sampleForTheme(key);
  const watermark = key === "andaaz" ? undefined : "WEDIZA · SAMPLE";
  return (
    <div data-artwork>
      <WeddingSite config={config} data={data} locale={locale} mode="preview" watermark={watermark} demo />
    </div>
  );
}
