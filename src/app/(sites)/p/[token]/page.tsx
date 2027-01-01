import { SignedLinkRefresher } from "@/components/signed-link-refresher";
import { isR2 } from "@/lib/storage-layout";
import type { Metadata } from "next";
import { log } from "@/lib/log";
import { Suspense } from "react";
import { SiteSkeleton } from "@/components/ui/skeleton";
import { connection } from "next/server";
import { loadPreview } from "@/features/previews/public";
import { WeddingSite } from "@/templates/engine/render";
import { siteLocales, type SiteLocale } from "@/templates/engine/types";
import { isBirthcard } from "@/templates/sections/birthcard/keys";
import { isBizcard } from "@/templates/sections/bizcard/keys";
import { ReviewBar } from "./review-bar";
import { BrandLockup } from "@/components/brand/lotus-mark";

export const metadata: Metadata = { title: "Invitation preview · Wediza", robots: { index: false, follow: false, nocache: true }, referrer: "no-referrer" };

/** Traceable but anonymous: preview number, short revision id and the day it was viewed. No customer details. */
function previewMark(number: number, revisionId: string): string {
  const day = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" }).format(new Date());
  return `WEDIZA · PREVIEW\nP${number}-${revisionId.slice(0, 6).toUpperCase()} · ${day}`;
}

export default function PreviewPage(props: PageProps<"/p/[token]">) {
  return (
    <Suspense fallback={<SiteSkeleton topBar />}>
      <Preview {...props} />
    </Suspense>
  );
}

async function Preview({ params, searchParams }: PageProps<"/p/[token]">) {
  await connection();
  const { token } = await params;
  const sp = await searchParams;
  const p = await loadPreview(token, { markViewed: true });
  log.info("preview.view", { entity: { type: "weddings", id: p.state === "ok" ? p.weddingId : null }, meta: p.state === "ok" ? { revision: p.number, status: p.status } : { state: p.state } });

  if (p.state !== "ok") {
    return (
      <main className="grid min-h-dvh place-items-center bg-[#f8f3ea] px-6 text-center">
        <div>
          <p className="text-2xl"><BrandLockup /></p>
          <h1 className="mt-6 text-2xl font-medium">{p.state === "expired" ? "This preview link has expired" : "This preview link isn't valid"}</h1>
          <p className="mt-2 text-black/60">Please ask us on WhatsApp for a fresh link.</p>
        </div>
      </main>
    );
  }

  const requested = String(sp.lang);
  const locale: SiteLocale = (siteLocales as readonly string[]).includes(requested) && p.languages.includes(requested as SiteLocale) ? (requested as SiteLocale) : p.primary;

  return (
    <>
      <ReviewBar
        token={token}
        noCouple={isBizcard(p.config.base) || isBirthcard(p.config.base)}
        number={p.number}
        status={p.status}
        message={p.message}
        approvedAt={p.approvedAt}
        approvedBy={p.approvedBy}
        feedback={p.feedback}
        hasPdf={p.hasPdf}
        languages={p.languages}
        locale={locale}
        revisionsIncluded={p.revisionsIncluded}
        changeRounds={p.changeRounds}
      />
      <div className="pt-14">
        {/* Watermarked until the customer approves the final design. */}
        {isR2() && <SignedLinkRefresher endpoint={`/api/p/${token}/links`} />}
        <WeddingSite config={p.config} data={p.data} locale={locale} mode="preview" watermark={p.approvedAt ? undefined : previewMark(p.number, p.revisionId)} />
      </div>
    </>
  );
}
