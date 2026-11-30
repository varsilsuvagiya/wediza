import { getTranslations } from "next-intl/server";
import { ButtonLink, Container } from "@/components/marketing/ui";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <Container className="py-32 text-center">
      <p className="font-display text-7xl text-gold">404</p>
      <h1 className="font-display mt-4 text-4xl text-ink">{t("title")}</h1>
      <p className="mt-3 text-muted-foreground">{t("body")}</p>
      <ButtonLink href="/" className="mt-8">
        {t("home")}
      </ButtonLink>
    </Container>
  );
}
