import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { namespaceMetadata } from "@/lib/seo";
import { ServicePage } from "@/components/marketing/service-page";

export async function generateMetadata({ params }: PageProps<"/[locale]/websites">): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata(locale, "/websites", "services.websites");
}

export default async function Page({ params }: PageProps<"/[locale]/websites">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return <ServicePage service="websites" designs={["palace","rajwada","midnight"]} frame="phone" />;
}
