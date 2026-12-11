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
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, letterSpacing: 6, textTransform: "uppercase", color: "#9b2a26" }}>
          <svg width="56" height="56" viewBox="0 0 64 64" fill="#9b2a26">
            <circle cx="32" cy="7.5" r="3" fill="#b8935a" />
            <path d="M32 15C38.5 25 38.5 36 32 47C25.5 36 25.5 25 32 15Z" />
            <path d="M32 47C24 43.5 17.5 35 16 25C24 27.5 30 35 32 47Z" fillOpacity=".85" />
            <path d="M32 47C40 43.5 46.5 35 48 25C40 27.5 34 35 32 47Z" fillOpacity=".85" />
            <path d="M32 47C22 48 11 44 6 36C15 34.5 25 38.5 32 47Z" fillOpacity=".65" />
            <path d="M32 47C42 48 53 44 58 36C49 34.5 39 38.5 32 47Z" fillOpacity=".65" />
            <path d="M14 54C24 51 40 51 50 54" fill="none" stroke="#b8935a" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {site.name}
        </div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 76, lineHeight: 1.05, fontFamily: "serif", maxWidth: 900 }}>{t("title")}</div>
        <div style={{ display: "flex", marginTop: 28, fontSize: 30, lineHeight: 1.4, color: "#6b5a50", maxWidth: 900 }}>{t("description")}</div>
        <div style={{ display: "flex", position: "absolute", left: 80, right: 80, bottom: 60, height: 2, background: "#b8935a" }} />
      </div>
    ),
    size,
  );
}
