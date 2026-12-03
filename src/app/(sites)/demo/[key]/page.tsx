import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { WeddingSite } from "@/templates/engine/render";
import { resolveConfig } from "@/templates/engine/resolve";
import { looks, siteLocales, themeKeys, type Look, type SiteLocale, type ThemeKey } from "@/templates/engine/types";
import { themeLookup } from "@/templates/registry.server";
import { themeMeta } from "@/templates/themes";
import { sampleAndaaz, sampleAyodhya, sampleFilmy, sampleGarba, sampleHaveli, sampleJannatBagh, samplePalace, sampleSafedrann, sampleSheeshmahal, sampleTimes, sampleVelvetbox, sampleWedding } from "@/templates/sample";

function demoThemeKey(key: string): string {
  return key === "andaaz-" ? "andaaz" : key;
}

export async function generateMetadata({ params }: PageProps<"/demo/[key]">): Promise<Metadata> {
  const { key } = await params;
  const meta = themeMeta[demoThemeKey(key) as ThemeKey];
  return {
    title: meta ? `${meta.name} · Sample invitation · Wediza` : "Wediza",
    description: meta ? `A live sample of the ${meta.name} (${meta.style}) wedding invitation website by Wediza, with sample names and functions.` : undefined,
    robots: { index: false, follow: true },
  };
}

export default function DemoPage(props: PageProps<"/demo/[key]">) {
  return (
    <Suspense>
      <Demo {...props} />
    </Suspense>
  );
}

/** Public sample invitation for each house design (sample data only, no customer data). */
async function Demo({ params, searchParams }: PageProps<"/demo/[key]">) {
  const { key: requestedKey } = await params;
  const key = demoThemeKey(requestedKey);
  if (!(themeKeys as readonly string[]).includes(key)) notFound();
  const sp = await searchParams;
  const locale = (siteLocales as readonly string[]).includes(String(sp.lang)) ? (sp.lang as SiteLocale) : "en";
  // Royal Palace has four looks; ?style=minimal etc. picks one (the style bar of the demo changes it live).
  const look = key === "palace" && (looks as readonly string[]).includes(String(sp.style)) ? (sp.style as Look) : undefined;
  const config = resolveConfig(key as ThemeKey, look ? { look } : {}, await themeLookup());
  const data = key === "andaaz" ? sampleAndaaz : key === "palace" ? samplePalace : key === "garba" ? sampleGarba : key === "times" ? sampleTimes : key === "haveli" ? sampleHaveli : key === "jannatbagh" ? sampleJannatBagh : key === "ayodhya" ? sampleAyodhya : key === "velvetbox" ? sampleVelvetbox : key === "sheeshmahal" ? sampleSheeshmahal : key === "safedrann" ? sampleSafedrann : key === "filmy" ? sampleFilmy : sampleWedding;
  const watermark = key === "andaaz" ? undefined : "WEDIZA · SAMPLE";
  return <WeddingSite config={config} data={data} locale={locale} mode="preview" watermark={watermark} demo />;
}
