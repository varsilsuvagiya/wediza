import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { namespaceMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/marketing/page-header";
import { CheckList, Container, Section } from "@/components/marketing/ui";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { FaqList } from "@/components/marketing/faq-list";
import { CtaBand } from "@/components/marketing/cta-band";

export async function generateMetadata({ params }: PageProps<"/[locale]/pricing">): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata(locale, "/pricing", "pricing");
}

export default async function PricingPage({ params }: PageProps<"/[locale]/pricing">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("pricing");
  const tf = await getTranslations("faq");
  const addons = t.raw("addons") as { name: string; price: string }[];

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} lede={t("lede")} />
      <Section className="pt-14">
        <Container>
          <PricingCards />
          <p className="mt-6 text-center text-sm text-muted-foreground">{t("note")}</p>
        </Container>
      </Section>
      <Section className="bg-paper">
        <Container className="grid gap-14 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl text-ink">{t("includedTitle")}</h2>
            <CheckList items={t.raw("included") as string[]} className="mt-8" />
          </div>
          <div>
            <h2 className="font-display text-4xl text-ink">{t("addonsTitle")}</h2>
            <dl className="mt-8 divide-y divide-hairline border-y border-hairline">
              {addons.map((a) => (
                <div key={a.name} className="flex items-baseline justify-between gap-6 py-4">
                  <dt>{a.name}</dt>
                  <dd className="font-display shrink-0 text-xl text-ink">{a.price}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </Section>
      <Section>
        <Container className="max-w-3xl">
          <FaqList items={(tf.raw("items") as { q: string; a: string }[]).filter((_, i) => [3, 4, 5].includes(i))} />
        </Container>
      </Section>
      <CtaBand />
    </>
  );
}
