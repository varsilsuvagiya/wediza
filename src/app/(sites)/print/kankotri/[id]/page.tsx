import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { loadKankotri, optionsSchema } from "@/features/kankotri/data";
import { Kankotri } from "@/templates/kankotri/kankotri";

export const metadata: Metadata = { title: "Kankotri · Wediza", robots: { index: false, follow: false } };

export default function PrintKankotriPage(props: PageProps<"/print/kankotri/[id]">) {
  return (
    <Suspense>
      <Print {...props} />
    </Suspense>
  );
}

/** Print-only HTML consumed by the PDF renderer (and shown as the admin preview). */
async function Print({ params, searchParams }: PageProps<"/print/kankotri/[id]">) {
  // Request-time only: direct DB reads give Next.js no dynamic signal (unlike fetch).
  await connection();
  const { id } = await params;
  const sp = await searchParams;
  const str = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const opts = optionsSchema.parse({ format: str("format"), size: str("size"), locale: str("lang") });
  const loaded = await loadKankotri(id, str("t"), str("theme"), str("sajode") === "1");
  if (!loaded) notFound();
  return <Kankotri config={loaded.config} data={loaded.data} mapQrSvg={loaded.mapQrSvg} locale={opts.locale} size={opts.size} />;
}
