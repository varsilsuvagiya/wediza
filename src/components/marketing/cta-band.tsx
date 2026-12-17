import { getTranslations } from "next-intl/server";
import { Container } from "./ui";
import { PrimaryCta } from "./contact-actions";

export async function CtaBand() {
  const t = await getTranslations("home.cta");
  return (
    <section className="px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="relative overflow-hidden rounded-[2rem] bg-kumkum-deep py-20 text-center text-[#f6ead6] sm:py-28">
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "radial-gradient(#f6ead6 1px, transparent 1px)", backgroundSize: "18px 18px" }}
          aria-hidden
        />
        <Container className="relative">
          <h2 className="font-display mx-auto max-w-2xl text-balance text-4xl leading-tight sm:text-5xl">{t("title")}</h2>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-[#f6ead6]/75">{t("lede")}</p>
          <div className="mt-9 flex justify-center">
            <PrimaryCta location="cta_band" className="bg-[#f6ead6] text-kumkum-deep shadow-none hover:bg-white" />
          </div>
        </Container>
      </div>
    </section>
  );
}
