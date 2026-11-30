import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { namespaceMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/marketing/page-header";
import { Container, Section } from "@/components/marketing/ui";
import { CtaBand } from "@/components/marketing/cta-band";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata(locale, "/about", "about");
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("about");
  const values = t.raw("values") as { title: string; body: string }[];

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} lede={t("lede")} />
      <Section>
        <Container className="max-w-3xl space-y-6 text-[1.15rem] leading-relaxed text-ink/85">
          {(t.raw("body") as string[]).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Container>
      </Section>
      <Section className="bg-paper">
        <Container>
          <h2 className="font-display text-4xl text-ink">{t("valuesTitle")}</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {values.map((v) => (
              <div key={v.title} className="border-t border-gold pt-6">
                <h3 className="font-display text-2xl text-ink">{v.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{v.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>
      <CtaBand />
    </>
  );
}
