import { ImageResponse } from "next/og";
import { getPublishedSite } from "@/features/site/published";
import { isBabycard } from "@/templates/sections/babycard/keys";
import { genderOf, isBirthcard } from "@/templates/sections/birthcard/keys";
import { birthcardStrings } from "@/templates/sections/birthcard/strings";
import { isBizcard } from "@/templates/sections/bizcard/keys";
import { isEcard } from "@/templates/sections/ecard/keys";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Invitation";

/**
 * Link-preview card (WhatsApp, iMessage, social). Uses the English names: the bundled OG renderer
 * has no Gujarati/Devanagari font. Password-protected sites show names only.
 */
export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getPublishedSite(slug);
  const p = site?.snapshot.config.palette ?? { bg: "#f8f3ea", text: "#2a1d17", accent: "#8e1b23", muted: "#8a7a70", line: "#d8c9b5" };
  const d = site?.snapshot.data;
  const groom = d?.groom.name.en ?? "";
  const bride = d?.bride.name.en ?? "";
  const base = site?.snapshot.config.base ?? "";
  // A birth card never shows the baby's name.
  const names = !isBirthcard(base) ? [groom, bride].filter(Boolean).join(" & ") : site?.visibility !== "password" ? birthcardStrings.en[d?.birth?.gender ?? genderOf(base)] : "";
  const label = isBirthcard(base) ? "Birth announcement" : isBizcard(base) ? "Grand opening invitation" : isBabycard(base) ? "Baby shower invitation" : isEcard(base) ? "Engagement invitation" : "Wedding invitation";
  const date =
    d?.date && site?.visibility !== "password"
      ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${d.date}T00:00:00Z`))
      : "";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: p.bg, color: p.text, fontFamily: "serif", border: `14px solid ${p.accent}` }}>
        <div style={{ fontSize: 28, letterSpacing: 8, color: p.accent, textTransform: "uppercase" }}>{label}</div>
        <div style={{ fontSize: groom && bride ? 104 : 72, marginTop: 36, display: "flex" }}>{names || "Wediza"}</div>
        {date && <div style={{ fontSize: 36, marginTop: 28, color: p.muted }}>{date}</div>}
      </div>
    ),
    size,
  );
}
