import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { namespaceMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/marketing/page-header";
import { designKeys, InvitationMock } from "@/components/marketing/invitation-mock";
import { Container, PhoneFrame, Section } from "@/components/marketing/ui";
import { Reveal } from "@/components/marketing/reveal";
import { CtaBand } from "@/components/marketing/cta-band";

export async function generateMetadata({ params }: PageProps<"/[locale]/designs">): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata(locale, "/designs", "designs");
}

export default async function DesignsPage({ params }: PageProps<"/[locale]/designs">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("designs");
  const tc = await getTranslations("common");

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} lede={t("lede")} />
      <Section className="pt-12 sm:pt-16">
        <Container className="space-y-20 sm:space-y-28">
          {designKeys.map((key, i) => (
            <Reveal key={key}>
              <article id={key} data-design-key={key} className={cn("grid scroll-mt-24 items-center gap-10 md:gap-16", i % 2 ? "md:grid-cols-[1fr_280px]" : "md:grid-cols-[280px_1fr]")}>
                {/* Same phone size for every design; odd rows only swap sides. */}
                <PhoneFrame className={cn("mx-auto w-[240px] md:w-[280px]", i % 2 && "md:order-2")}>
                  <InvitationMock design={key} />
                </PhoneFrame>
                <div className={i % 2 ? "md:order-1" : undefined}>
                  <p className="eyebrow">{t(`items.${key}.style`)}</p>
                  <h2 className="font-display mt-2 text-5xl text-ink sm:text-6xl">{t(`items.${key}.name`)}</h2>
                  <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">{t(`items.${key}.tagline`)}</p>
                  <dl className="mt-8 border-t border-hairline pt-5 text-sm">
                    <dt className="text-muted-foreground">{t("suitsLabel")}</dt>
                    <dd className="mt-1 text-ink">{t(`items.${key}.suits`)}</dd>
                  </dl>
                  <a href={`/demo/${key}${locale === "en" ? "" : `?lang=${locale}`}`} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-kumkum hover:underline">
                    {tc("liveDemo")} →
                  </a>
                </div>
              </article>
            </Reveal>
          ))}
        </Container>
      </Section>
      <CtaBand />
    </>
  );
}
