import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { namespaceMetadata } from "@/lib/seo";
import { PageHeader } from "@/components/marketing/page-header";
import { InvitationMock, type DesignKey } from "@/components/marketing/invitation-mock";
import { Container, Section } from "@/components/marketing/ui";
import { CtaBand } from "@/components/marketing/cta-band";

const items: { service: "websites" | "kankotri" | "animated"; design: DesignKey }[] = [
  { service: "websites", design: "filmy" },
  { service: "kankotri", design: "patola" },
  { service: "animated", design: "midnight" },
];

export async function generateMetadata({ params }: PageProps<"/[locale]/invitations">): Promise<Metadata> {
  const { locale } = await params;
  return namespaceMetadata(locale, "/invitations", "services.invitations");
}

export default async function InvitationsPage({ params }: PageProps<"/[locale]/invitations">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("services");
  const tc = await getTranslations("common");

  return (
    <>
      <PageHeader eyebrow={t("invitations.eyebrow")} title={t("invitations.title")} lede={t("invitations.lede")} />
      <Section>
        <Container className="grid gap-6 md:grid-cols-3">
          {items.map(({ service, design }) => (
            <Link key={service} href={`/${service}`} className="group flex flex-col overflow-hidden rounded-3xl border border-hairline bg-paper">
              <div className="grid place-items-center bg-secondary px-10 pt-10">
                <div className="w-[62%] overflow-hidden rounded-t-2xl shadow-lg transition-transform duration-500 group-hover:-translate-y-1.5">
                  <InvitationMock design={design} className="aspect-[9/12]" />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-7">
                <h2 className="font-display text-3xl text-ink">{t(`${service}.eyebrow`)}</h2>
                <p className="mt-3 flex-1 leading-relaxed text-muted-foreground">{t(`${service}.lede`)}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-kumkum">
                  {tc("learnMore")} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </div>
            </Link>
          ))}
        </Container>
      </Section>
      <CtaBand />
    </>
  );
}
