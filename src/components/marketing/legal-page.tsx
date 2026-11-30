import { getTranslations } from "next-intl/server";
import type { LegalDoc } from "@/content/legal";
import { Container, Section } from "./ui";

export async function LegalPage({ title, doc }: { title: string; doc: LegalDoc }) {
  const t = await getTranslations("legal");
  const notice = t("translationNotice");
  return (
    <Section className="pt-12 sm:pt-20">
      <Container className="max-w-3xl">
        <h1 className="font-display text-5xl text-ink">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {t("updated")}: {doc.updated}
        </p>
        {notice && <p className="mt-6 rounded-2xl bg-secondary px-5 py-4 text-sm">{notice}</p>}
        <div lang="en" className="mt-12 space-y-10">
          {doc.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-xl font-medium text-ink">{s.heading}</h2>
              {s.body.map((p) => (
                <p key={p} className="mt-3 leading-relaxed text-ink/80">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      </Container>
    </Section>
  );
}
