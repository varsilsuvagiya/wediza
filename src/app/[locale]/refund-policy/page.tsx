import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata } from "@/lib/seo";
import { refund } from "@/content/legal";
import { LegalPage } from "@/components/marketing/legal-page";

export async function generateMetadata({ params }: PageProps<"/[locale]/refund-policy">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "legal" });
  return pageMetadata({ locale: locale as Locale, path: "/refund-policy", title: t("refundTitle"), description: refund.sections[0].body[0] });
}

export default async function Page({ params }: PageProps<"/[locale]/refund-policy">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("legal");
  return <LegalPage title={t("refundTitle")} doc={refund} />;
}
