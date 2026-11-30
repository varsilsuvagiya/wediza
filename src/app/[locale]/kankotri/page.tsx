import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { namespaceMetadata } from "@/lib/seo";
import { ServicePage } from "@/components/marketing/service-page";

export async function generateMetadata({ params }: PageProps<"/[locale]/kankotri">): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata(locale, "/kankotri", "services.kankotri");
}

export default async function Page({ params }: PageProps<"/[locale]/kankotri">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return <ServicePage service="kankotri" designs={["rajwada","kesariya","shwet"]} frame="paper" />;
}
