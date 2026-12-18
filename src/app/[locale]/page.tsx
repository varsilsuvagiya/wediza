import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { localizedPath, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { designKeys, InvitationMock } from "@/components/marketing/invitation-mock";
import { ButtonLink, CheckList, Container, PhoneFrame, Section, SectionHeading } from "@/components/marketing/ui";
import { Reveal } from "@/components/marketing/reveal";
import { FaqList } from "@/components/marketing/faq-list";
import { CtaBand } from "@/components/marketing/cta-band";
import { PrimaryCta } from "@/components/marketing/contact-actions";
import { PricingCards } from "@/components/marketing/pricing-cards";

type Item = { title: string; body: string };

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return pageMetadata({ locale: locale as Locale, path: "/", description: t("description") });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("home");
  const tc = await getTranslations("common");
  const td = await getTranslations("designs");
  const tf = await getTranslations("faq");

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <Container className="grid items-center gap-14 pt-10 pb-20 sm:pt-16 lg:grid-cols-[1.05fr_1fr] lg:pb-28">
          <div>
            <div>
              <p className="eyebrow">{t("hero.eyebrow")}</p>
              <h1 className="font-display mt-4 text-balance text-[3rem] leading-[0.98] text-ink sm:text-7xl">{t("hero.title")}</h1>
              <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">{t("hero.lede")}</p>
            </div>
            <div>
              <div className="mt-9 flex flex-wrap gap-3">
                <PrimaryCta label={t("hero.primary")} location="hero" />
                <ButtonLink href="/designs" variant="secondary" track={{ event: "cta_click", params: { location: "hero", target: "designs" } }}>
                  {t("hero.secondary")}
                </ButtonLink>
              </div>
              <p className="mt-5 text-sm text-muted-foreground">{t("hero.note")}</p>
            </div>
          </div>
          <div className="relative mx-auto h-[540px] w-full max-w-[460px] sm:h-[600px]">
            <PhoneFrame className="absolute top-12 left-0 w-[44%] -rotate-[7deg]">
              <InvitationMock design="ayodhya" />
            </PhoneFrame>
            <PhoneFrame className="absolute top-0 left-1/2 z-10 w-[50%] -translate-x-1/2">
              <InvitationMock design="palace" />
            </PhoneFrame>
            <PhoneFrame className="absolute top-12 right-0 w-[44%] rotate-[7deg]">
              <InvitationMock design="sheeshmahal" />
            </PhoneFrame>
          </div>
        </Container>
      </section>

      {/* Services */}
      <Section className="border-t border-hairline bg-paper">
        <Container>
          <SectionHeading eyebrow={t("services.eyebrow")} title={t("services.title")} />
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-4">
            {(t.raw("services.items") as Item[]).map((item, i) => (
              <div key={item.title} className="bg-paper p-7">
                <p className="font-display text-3xl text-kumkum">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-6 text-lg font-medium text-ink">{item.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* Featured designs */}
      <Section>
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow={t("featured.eyebrow")} title={t("featured.title")} lede={t("featured.lede")} />
            <Link href="/designs" className="inline-flex items-center gap-2 text-sm font-medium text-kumkum hover:underline">
              {tc("viewDesigns")} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </Container>
        <div className="mt-14 overflow-x-auto pb-4 [scrollbar-width:none]">
          <div className="mx-auto flex w-max gap-6 px-5 sm:px-8 lg:max-w-6xl lg:w-auto lg:grid lg:grid-cols-4">
            {designKeys.map((key, i) => (
              <Reveal key={key} delay={(i % 4) * 0.06} className="w-[200px] lg:w-auto">
                <Link href={`/designs#${key}`} className="group block">
                  <div className="overflow-hidden rounded-2xl shadow-[0_20px_40px_-24px_rgba(60,30,20,0.5)] transition-transform duration-500 group-hover:-translate-y-1.5">
                    <InvitationMock design={key} />
                  </div>
                  <p className="font-display mt-4 text-xl text-ink">{td(`items.${key}.name`)}</p>
                  <p className="text-sm text-muted-foreground">{td(`items.${key}.style`)}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </Section>

      {/* Website showcase */}
      <Section className="bg-paper">
        <Container className="grid items-center gap-16 lg:grid-cols-2">
          <Reveal className="order-2 lg:order-1">
            <div className="relative mx-auto w-[260px]">
              <div className="absolute -inset-10 rounded-full bg-gold-soft/50 blur-3xl" aria-hidden />
              <PhoneFrame className="relative">
                <InvitationMock design="haveli" />
              </PhoneFrame>
            </div>
          </Reveal>
          <div className="order-1 lg:order-2">
            <SectionHeading eyebrow={t("website.eyebrow")} title={t("website.title")} lede={t("website.lede")} />
            <CheckList items={t.raw("website.points") as string[]} className="mt-8" />
            <Link href="/websites" className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-kumkum hover:underline">
              {tc("learnMore")}<span className="sr-only">: {t("website.eyebrow")}</span> <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </Container>
      </Section>

      {/* Kankotri showcase */}
      <Section>
        <Container className="grid items-center gap-16 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow={t("kankotri.eyebrow")} title={t("kankotri.title")} lede={t("kankotri.lede")} />
            <CheckList items={t.raw("kankotri.points") as string[]} className="mt-8" />
            <Link href="/kankotri" className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-kumkum hover:underline">
              {tc("learnMore")}<span className="sr-only">: {t("kankotri.eyebrow")}</span> <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <Reveal>
            <div className="relative mx-auto w-full max-w-[380px]">
              <div className="absolute top-6 left-8 w-[86%] rotate-[5deg] rounded-sm bg-[#efe6d4] shadow-lg" style={{ aspectRatio: "9/16" }} aria-hidden />
              <div className="relative w-[86%] -rotate-[2deg] rounded-sm shadow-[0_30px_50px_-25px_rgba(60,30,20,0.55)]">
                <InvitationMock design="patola" />
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* Animated showcase */}
      <section className="bg-[#0d0f14] py-20 text-[#e9dcc3] sm:py-28">
        <Container className="grid items-center gap-16 lg:grid-cols-2">
          <div>
            <p className="text-[0.8rem] font-medium text-[#b9a27a]">{t("animated.eyebrow")}</p>
            <h2 className="font-display mt-3 text-balance text-[2.15rem] leading-[1.08] sm:text-5xl">{t("animated.title")}</h2>
            <p className="mt-5 max-w-xl text-pretty leading-relaxed text-[#e9dcc3]/70">{t("animated.lede")}</p>
            <ul className="mt-8 space-y-3">
              {(t.raw("animated.points") as string[]).map((p) => (
                <li key={p} className="flex gap-3">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#b9a27a]" aria-hidden />
                  {p}
                </li>
              ))}
            </ul>
            <Link href="/animated" className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[#e9dcc3] hover:underline">
              {tc("learnMore")}<span className="sr-only">: {t("animated.eyebrow")}</span> <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <Reveal>
            <PhoneFrame className="mx-auto w-[260px]">
              <InvitationMock design="midnight" />
            </PhoneFrame>
          </Reveal>
        </Container>
      </section>

      {/* Process */}
      <Section>
        <Container>
          <SectionHeading eyebrow={t("process.eyebrow")} title={t("process.title")} align="center" />
          <ol className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
            {(t.raw("process.steps") as Item[]).map((s, i) => (
              <li key={s.title} className="relative">
                <div className="flex items-center gap-3">
                  <span className="font-display grid size-10 place-items-center rounded-full border border-gold text-lg text-kumkum">{i + 1}</span>
                  <span className="hidden h-px flex-1 bg-hairline lg:block" aria-hidden />
                </div>
                <h3 className="mt-5 font-medium text-ink">{s.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* Pricing */}
      <Section className="bg-paper">
        <Container>
          <SectionHeading eyebrow={t("pricing.eyebrow")} title={t("pricing.title")} align="center" />
          <PricingCards className="mt-14" />
          <p className="mt-8 text-center">
            <Link href="/pricing" className="text-sm font-medium text-kumkum hover:underline">
              {tc("seePricing")} →
            </Link>
          </p>
        </Container>
      </Section>

      {/* Testimonials: sample content renders only outside production until real reviews are added. */}
      {process.env.NODE_ENV !== "production" && (
        <Section>
          <Container>
            <SectionHeading eyebrow={t("testimonials.eyebrow")} title={t("testimonials.title")} />
            <p className="mt-2 text-xs text-muted-foreground">{t("testimonials.sampleNote")}</p>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {(t.raw("testimonials.items") as { quote: string; name: string; place: string }[]).map((q) => (
                <figure key={q.quote} className="rounded-3xl border border-hairline bg-paper p-8">
                  <blockquote className="font-display text-[1.35rem] leading-snug text-ink">“{q.quote}”</blockquote>
                  <figcaption className="mt-6 text-sm text-muted-foreground">
                    {q.name} · {q.place}
                  </figcaption>
                </figure>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* FAQ */}
      <Section>
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <SectionHeading eyebrow={t("faq.eyebrow")} title={t("faq.title")} />
          <FaqList items={(tf.raw("items") as { q: string; a: string }[]).slice(0, 5)} />
        </Container>
      </Section>

      <CtaBand />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd(locale)).replace(/</g, "\\u003c") }} />
    </>
  );
}

/** Organization + WebSite structured data, so search engines show the brand name, logo and contact. */
function homeJsonLd(locale: string) {
  const url = new URL(localizedPath(locale as Locale, "/"), site.url).toString();
  const org = {
    "@type": "Organization",
    "@id": `${site.url}/#organization`,
    name: site.name,
    url: site.url,
    logo: new URL("/brand/icon-512.png", site.url).toString(),
    ...(site.email ? { email: site.email } : {}),
    ...(site.whatsapp ? { contactPoint: { "@type": "ContactPoint", telephone: `+${site.whatsapp.replace(/\D/g, "")}`, contactType: "customer service", availableLanguage: ["English", "Gujarati", "Hindi"] } } : {}),
  };
  return {
    "@context": "https://schema.org",
    "@graph": [org, { "@type": "WebSite", "@id": `${site.url}/#website`, url, name: site.name, inLanguage: locale, publisher: { "@id": org["@id"] } }],
  };
}
