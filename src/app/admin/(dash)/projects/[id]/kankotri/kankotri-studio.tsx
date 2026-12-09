"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Download, ExternalLink, FileText } from "lucide-react";
import { kankotriFormats, kankotriSizes, type KankotriFormat, type KankotriSize } from "@/templates/kankotri/strings";
import { Button, Card, inputClass, Notice } from "@/components/admin/ui";

const formatLabels: Record<KankotriFormat, string> = {
  traditional: "Traditional kankotri (cover, invitation, functions, family, extra pages)",
  single: "Single page",
  two: "Two page",
  booklet: "Booklet (multi-page)",
  full: "Full invitation (same pages as the website)",
};

export function KankotriStudio({ weddingId, defaultLocale }: { weddingId: string; defaultLocale: "gu" | "hi" | "en" }) {
  const router = useRouter();
  const [format, setFormat] = useState<KankotriFormat>("traditional");
  const [size, setSize] = useState<KankotriSize>("a4");
  const [locale, setLocale] = useState(defaultLocale);
  const [result, setResult] = useState<{ tone: "success" | "error"; text: string; url?: string } | null>(null);
  const [pending, start] = useTransition();
  const previewUrl = `/print/kankotri/${weddingId}?${new URLSearchParams({ format, size, lang: locale })}`;

  const generate = () =>
    start(async () => {
      setResult(null);
      const res = await fetch(`/api/admin/kankotri/${weddingId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ format, size, locale }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setResult({ tone: "error", text: json.error === "render_failed" ? "PDF rendering failed. Check that Chromium is available on the server." : `Failed: ${json.error ?? res.status}` });
        return;
      }
      const warn = json.overflowingPages?.length ? ` Content is cut off on page ${json.overflowingPages.join(", ")}: try a larger size or the two-page/booklet format.` : "";
      setResult({ tone: warn ? "error" : "success", text: `PDF ready (${Math.round(json.bytes / 1024)} KB).${warn}`, url: json.url });
      router.refresh();
    });

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
      <Card title="Options">
        <div className="space-y-4 p-5">
          <label className="block text-sm">
            <span className="font-medium">Language</span>
            <select value={locale} onChange={(e) => setLocale(e.target.value as typeof locale)} className={`${inputClass} mt-1.5`}>
              <option value="gu">Gujarati</option>
              <option value="hi">Hindi</option>
              <option value="en">English</option>
            </select>
          </label>
          <fieldset>
            <legend className="text-sm font-medium">Format</legend>
            <div className="mt-1.5 space-y-1.5">
              {kankotriFormats.map((f) => (
                <label key={f} className="flex items-center gap-2 text-sm">
                  <input type="radio" name="format" checked={format === f} onChange={() => setFormat(f)} className="accent-kumkum" /> {formatLabels[f]}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm">
            <span className="font-medium">Size</span>
            <select value={size} onChange={(e) => setSize(e.target.value as KankotriSize)} className={`${inputClass} mt-1.5`}>
              {(Object.keys(kankotriSizes) as KankotriSize[]).map((k) => (
                <option key={k} value={k}>
                  {kankotriSizes[k].label}
                </option>
              ))}
            </select>
          </label>
          <p className="text-xs text-black/50">Uses the project&apos;s saved design, website content (names, invitation wording, families, contacts) and functions. The QR code appears once the website is published.</p>
          <Button onClick={generate} disabled={pending} className="w-full">
            <FileText className="size-4" /> {pending ? "Generating… (up to 30s)" : "Generate PDF"}
          </Button>
          {result && <Notice tone={result.tone}>{result.text}</Notice>}
          {result?.url && (
            <a href={result.url} className="inline-flex items-center gap-1.5 text-sm font-medium text-kumkum hover:underline">
              <Download className="size-4" /> Download PDF
            </a>
          )}
        </div>
      </Card>
      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-black/55">Live preview (HTML; the PDF matches it page for page)</span>
          <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-kumkum hover:underline">
            Open <ExternalLink className="size-3.5" />
          </a>
        </div>
        <iframe key={previewUrl} src={previewUrl} title="Kankotri preview" className="h-[820px] w-full rounded-xl border border-black/[0.06] bg-[#e9e5de]" />
      </div>
    </div>
  );
}
