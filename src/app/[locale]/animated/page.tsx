import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { namespaceMetadata } from "@/lib/seo";
import { ServicePage } from "@/components/marketing/service-page";

export async function generateMetadata({ params }: PageProps<"/[locale]/animated">): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata(locale, "/animated", "services.animated");
}

export default async function Page({ params }: PageProps<"/[locale]/animated">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return <ServicePage service="animated" designs={["toran","midnight","rajwada"]} frame="phone" />;
}
