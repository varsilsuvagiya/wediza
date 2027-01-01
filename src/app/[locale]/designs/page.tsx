import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { namespaceMetadata } from "@/lib/seo";
import { occasionText } from "@/lib/occasions";
import { publicOccasions } from "@/features/occasions/public";
import { PageHeader } from "@/components/marketing/page-header";
import { designKeys, InvitationMock } from "@/components/marketing/invitation-mock";
import { isBabycard, publicBabycards } from "@/templates/sections/babycard/keys";
import { isBirthcard, publicBirthcards } from "@/templates/sections/birthcard/keys";
import { isBizcard, publicBizcards } from "@/templates/sections/bizcard/keys";
import { isEcard, publicEcards } from "@/templates/sections/ecard/keys";
import { Section } from "@/components/marketing/ui";
import { CtaBand } from "@/components/marketing/cta-band";
import { DesignList } from "./design-list";

export async function generateMetadata({ params }: PageProps<"/[locale]/designs">): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata(locale, "/designs", "designs");
}

export default async function DesignsPage({ params }: PageProps<"/[locale]/designs">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("designs");
  const tc = await getTranslations("common");
  const demo = (key: string) => `/demo/${key}${locale === "en" ? "" : `?lang=${locale}`}`;
  const occasions = (await publicOccasions())
    .map((o) => ({ slug: o.slug, label: occasionText(o.name, locale as Locale), designs: o.designs.filter((k) => (designKeys as readonly string[]).includes(k) || (isEcard(k) && publicEcards.includes(k)) || (isBabycard(k) && publicBabycards.includes(k)) || (isBizcard(k) && publicBizcards.includes(k)) || (isBirthcard(k) && publicBirthcards.includes(k))) }))
    .filter((o) => o.designs.length > 0);

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} lede={t("lede")} />
      <Section className="pt-12 sm:pt-16">
        <DesignList
          occasions={occasions}
          allLabel={t("filterAll")}
          filterLabel={t("filterLabel")}
          cardGroups={[
            {
              id: "engagement-ecards", title: t("cardsTitle"), lede: t("cardsLede"),
              cards: publicEcards.map((key) => {
                const name = t(`cards.${key}.name`);
                return { key, name, style: t(`cards.${key}.style`), alt: t("cardAlt", { name }), href: demo(key), thumb: `/templates/ecard/${key}/thumb.webp` };
              }),
            },
            {
              id: "baby-shower-ecards", title: t("babyTitle"), lede: t("babyLede"),
              cards: publicBabycards.map((key) => {
                const name = t(`babyCards.${key}.name`);
                return { key, name, style: t(`babyCards.${key}.style`), alt: t("babyAlt", { name }), href: demo(key), thumb: `/templates/babycard/${key}/thumb.webp` };
              }),
            },
            {
              id: "birth-ecards", title: t("birthTitle"), lede: t("birthLede"),
              cards: publicBirthcards.map((key) => {
                const name = t(`birthCards.${key}.name`);
                return { key, name, style: t(`birthCards.${key}.style`), alt: t("birthAlt", { name }), href: demo(key), thumb: `/templates/birthcard/${key}/thumb.webp` };
              }),
            },
            {
              id: "grand-opening-ecards", title: t("openingTitle"), lede: t("openingLede"),
              cards: publicBizcards.map((key) => {
                const name = t(`openingCards.${key}.name`);
                return { key, name, style: t(`openingCards.${key}.style`), alt: t("openingAlt", { name }), href: demo(key), thumb: `/templates/bizcard/${key}/thumb.webp` };
              }),
            },
          ]}
          designs={designKeys.map((key) => ({
            key,
            mock: <InvitationMock design={key} />,
            details: (
              <>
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
              </>
            ),
          }))}
        />
      </Section>
      <CtaBand />
    </>
  );
}
