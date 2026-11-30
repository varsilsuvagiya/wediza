import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { namespaceMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/marketing/page-header";
import { CheckList, Container, Section } from "@/components/marketing/ui";
import { CtaBand } from "@/components/marketing/cta-band";

export async function generateMetadata({ params }: PageProps<"/[locale]/how-it-works">): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata(locale, "/how-it-works", "howItWorks");
}

export default async function HowItWorksPage({ params }: PageProps<"/[locale]/how-it-works">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("howItWorks");
  const th = await getTranslations("home.process");
  const steps = th.raw("steps") as { title: string; body: string }[];

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} lede={t("lede")} />
      <Section>
        <Container>
          <ol className="relative ml-5 border-l border-hairline">
            {steps.map((s, i) => (
              <li key={s.title} className="relative pb-14 pl-10 last:pb-0">
                <span className="font-display absolute top-0 -left-5 grid size-10 place-items-center rounded-full border border-gold bg-ivory text-lg text-kumkum">
                  {i + 1}
                </span>
                <h2 className="font-display text-3xl text-ink">{s.title}</h2>
                <p className="mt-2 max-w-xl leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>
      <Section className="bg-paper">
        <Container className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-hairline bg-ivory p-8">
            <h2 className="font-display text-3xl text-ink">{t("youTitle")}</h2>
            <CheckList items={t.raw("you") as string[]} className="mt-6" />
          </div>
          <div className="rounded-3xl bg-ink p-8 text-ivory">
            <h2 className="font-display text-3xl">{t("weTitle")}</h2>
            <CheckList items={t.raw("we") as string[]} className="mt-6 [&_svg]:text-gold" />
          </div>
        </Container>
      </Section>
      <CtaBand />
    </>
  );
}
