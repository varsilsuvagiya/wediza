import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Mail, MessageCircle } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { namespaceMetadata } from "@/lib/seo";
import { site, whatsappLink } from "@/lib/site";
import { PageHeader } from "@/components/marketing/page-header";
import { Container, Section } from "@/components/marketing/ui";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata(locale, "/contact", "contact");
}

/**
 * Contact channels. The structured details form is sent privately per customer (Phase 4),
 * so there is deliberately no public form that pretends to submit.
 */
export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("contact");
  const tc = await getTranslations("common");
  const wa = whatsappLink(tc("whatsappPrefill"));

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} lede={t("lede")} />
      <Section>
        <Container>
          {wa || site.email ? (
            <div className="grid gap-5 md:grid-cols-2">
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" data-track-location="contact_page" className="group rounded-3xl bg-kumkum-deep p-8 text-[#f6ead6] transition-colors hover:bg-kumkum">
                  <MessageCircle className="size-6" aria-hidden />
                  <h2 className="font-display mt-10 text-4xl">{t("whatsappTitle")}</h2>
                  <p className="mt-2 text-[#f6ead6]/75">{tc("whatsapp")} →</p>
                </a>
              )}
              {site.email && (
                <a href={`mailto:${site.email}`} className="rounded-3xl border border-hairline bg-paper p-8 transition-colors hover:border-ink/30">
                  <Mail className="size-6 text-kumkum" aria-hidden />
                  <h2 className="font-display mt-10 text-4xl text-ink">{t("emailTitle")}</h2>
                  <p className="mt-2 text-muted-foreground">{site.email}</p>
                </a>
              )}
            </div>
          ) : (
            <p className="rounded-3xl border border-dashed border-hairline p-8 text-muted-foreground">{t("notConfigured")}</p>
          )}
          <p className="mt-8 text-sm text-muted-foreground">{t("hours")}</p>
        </Container>
      </Section>
    </>
  );
}
