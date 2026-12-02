import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { WeddingSite } from "@/templates/engine/render";
import { resolveConfig } from "@/templates/engine/resolve";
import { siteLocales, themeKeys, type SiteLocale, type ThemeKey } from "@/templates/engine/types";
import { themeLookup } from "@/templates/registry.server";
import { themeMeta } from "@/templates/themes";
import { sampleWedding } from "@/templates/sample";

export async function generateMetadata({ params }: PageProps<"/demo/[key]">): Promise<Metadata> {
  const { key } = await params;
  const meta = themeMeta[key as ThemeKey];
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
  const { key } = await params;
  if (!(themeKeys as readonly string[]).includes(key)) notFound();
  const sp = await searchParams;
  const locale = (siteLocales as readonly string[]).includes(String(sp.lang)) ? (sp.lang as SiteLocale) : "en";
  const config = resolveConfig(key as ThemeKey, {}, await themeLookup());
  return <WeddingSite config={config} data={sampleWedding} locale={locale} mode="preview" watermark="WEDIZA · SAMPLE" />;
}
