import { getTranslations } from "next-intl/server";
import { Container, PhoneFrame, Section } from "./ui";
import { PageHeader } from "./page-header";
import { InvitationMock, type DesignKey } from "./invitation-mock";
import { CtaBand } from "./cta-band";
import { PrimaryCta } from "./contact-actions";
import { Reveal } from "./reveal";

type Feature = { title: string; body: string };

/** Shared layout for the Websites / Kankotri / Animated service pages. */
export async function ServicePage({
  service,
  designs,
  frame = "phone",
}: {
  service: "websites" | "kankotri" | "animated";
  designs: DesignKey[];
  frame?: "phone" | "paper";
}) {
  const t = await getTranslations(`services.${service}`);
  const features = t.raw("features") as Feature[];
  const note = t.has("videoNote") ? t("videoNote") : null;

  return (
    <>
      <PageHeader eyebrow={t("eyebrow")} title={t("title")} lede={t("lede")}>
        <div className="mt-8">
          <PrimaryCta location="service_page" />
        </div>
      </PageHeader>

      <Section className="bg-paper">
        <Container>
          <div className="flex flex-wrap items-end justify-center gap-6 sm:gap-10">
            {designs.map((d, i) => (
              <Reveal key={d} delay={i * 0.08} className={i === 1 ? "w-[220px] sm:w-[250px]" : "w-[180px] sm:w-[210px]"}>
                {frame === "phone" ? (
                  <PhoneFrame>
                    <InvitationMock design={d} />
                  </PhoneFrame>
                ) : (
                  <div className="rounded-sm shadow-[0_30px_50px_-25px_rgba(60,30,20,0.55)]">
                    <InvitationMock design={d} />
                  </div>
                )}
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="border-t border-hairline pt-6">
                <h2 className="text-lg font-medium text-ink">{f.title}</h2>
                <p className="mt-2 leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
          {note && <p className="mt-12 text-sm text-muted-foreground">{note}</p>}
        </Container>
      </Section>

      <CtaBand />
    </>
  );
}
