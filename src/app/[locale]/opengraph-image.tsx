import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { site } from "@/lib/site";

export const alt = `${site.name} · Wedding invitation studio`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/** Social share card for every marketing page (WhatsApp, Facebook, X, LinkedIn previews). Built at build time. */
export default async function OgImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  // Latin-only built-in font: use the English tagline for every locale so no glyphs are missing.
  const t = await getTranslations({ locale: "en", namespace: "meta" });
  void locale;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "80px", background: "#f8f3ea", color: "#2a1d18" }}>
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 6, textTransform: "uppercase", color: "#9b2226" }}>{site.name}</div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 76, lineHeight: 1.05, fontFamily: "serif", maxWidth: 900 }}>{t("title")}</div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 30, lineHeight: 1.4, color: "#6b5a50", maxWidth: 900 }}>{t("description")}</div>
        <div style={{ display: "flex", position: "absolute", left: 80, right: 80, bottom: 60, height: 2, background: "#c9a227" }} />
      </div>
    ),
    size,
  );
}
