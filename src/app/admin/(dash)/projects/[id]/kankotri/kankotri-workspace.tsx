"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Download, ExternalLink, FileText, RotateCw } from "lucide-react";
import { kankotriFormats, kankotriSizes, type KankotriFormat, type KankotriSize } from "@/templates/kankotri/strings";
import { Button, labelClass, Notice, selectClass } from "@/components/admin/ui";
import { Modal, Tip, toast, useConfirm } from "@/components/admin/overlays";
import { KankotriContentEditor, type KankotriContentEditorProps, type Lang } from "./kankotri-content-editor";
import { cn } from "@/lib/utils";

/*
 * Kankotri workspace: the text editor on the left, a sticky preview with the PDF options on the right
 * (a drawer below 1024px). It owns what the two halves share: the language (what you edit is what the
 * preview shows), the counter that reloads the preview after a save, and the unsaved flag.
 *
 * PDF generation still goes through POST /api/admin/kankotri/[id] exactly as before; only the UI around
 * it changed.
 */

const formatNames: Record<KankotriFormat, string> = { traditional: "Traditional kankotri", single: "Single page", two: "Two page", booklet: "Booklet", full: "Full invitation" };
const formatHints: Record<KankotriFormat, string> = {
  traditional: "Cover, invitation, functions, family and extra pages.",
  single: "Everything on one page.",
  two: "Two pages.",
  booklet: "Multi-page booklet.",
  full: "The same pages as the website.",
};
const langNames: Record<Lang, string> = { gu: "Gujarati", hi: "Hindi", en: "English" };

const desktopQuery = "(min-width: 1024px)";
/** True from 1024px up. The desktop preview panel only mounts then, so small screens don't load the preview twice (panel and drawer). */
function useDesktop() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(desktopQuery);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(desktopQuery).matches,
    () => false,
  );
}

type Result = { kind: "success" | "warning" | "error"; text: string; url?: string };

export function KankotriWorkspace({ defaultLocale, ...editor }: Omit<KankotriContentEditorProps, "lang" | "onLangChange" | "onSaved" | "onDirtyChange" | "onOpenPreview"> & { defaultLocale: Lang }) {
  const router = useRouter();
  const confirm = useConfirm();
  const desktop = useDesktop();
  const weddingId = editor.weddingId;

  const [lang, setLang] = useState<Lang>(defaultLocale);
  const [tick, setTick] = useState(0); // bumps after a successful save or a manual reload
  const [dirty, setDirty] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const [format, setFormat] = useState<KankotriFormat>("traditional");
  const [size, setSize] = useState<KankotriSize>("a4");
  const [pdfLang, setPdfLang] = useState<Lang | null>(null); // null: follow the editing language
  const locale = pdfLang ?? lang;

  const [generating, setGenerating] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  const previewUrl = `/print/kankotri/${weddingId}?${new URLSearchParams({ format, size, lang })}`;

  useEffect(() => {
    if (!generating) return;
    const t0 = Date.now();
    const id = window.setInterval(() => setElapsed(Math.floor((Date.now() - t0) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, [generating]);

  const generate = async () => {
    if (generating) return; // no duplicate submissions
    if (dirty && !(await confirm({ title: "Generate without your unsaved changes?", description: "The PDF is made from the last saved texts. Save first to include your edits.", confirmLabel: "Generate anyway", cancelLabel: "Go back", tone: "primary" }))) return;
    setResult(null);
    setElapsed(0);
    setGenerating(true);
    try {
      const res = await fetch(`/api/admin/kankotri/${weddingId}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ format, size, locale }) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const text = json.error === "render_failed" ? "PDF rendering failed. Check that Chromium is available on the server." : `Failed: ${json.error ?? res.status}`;
        setResult({ kind: "error", text });
        toast("PDF not generated", { type: "error", description: text });
        return;
      }
      const cut: number[] = json.overflowingPages ?? [];
      const kb = Math.round((json.bytes ?? 0) / 1024);
      if (cut.length) {
        const text = `PDF ready (${kb} KB), but content is cut off on page ${cut.join(", ")}. Try a larger size or the two-page or booklet format.`;
        setResult({ kind: "warning", text, url: json.url });
        toast("PDF ready, with a warning", { type: "info", description: `Content is cut off on page ${cut.join(", ")}.` });
      } else {
        setResult({ kind: "success", text: `PDF ready (${kb} KB).`, url: json.url });
        toast("PDF ready", { description: `${kb} KB. It is in the list below.` });
      }
      router.refresh(); // the "Generated PDFs" list is server data
    } catch {
      const text = "The server could not be reached. Check your connection and try again.";
      setResult({ kind: "error", text });
      toast("PDF not generated", { type: "error", description: text });
    } finally {
      setGenerating(false);
    }
  };

  const panel = (inDrawer: boolean) => (
    <div className="space-y-4">
      <section className="rounded-xl border border-line bg-surface">
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
          <div>
            <h2 className="text-[0.9rem] font-semibold">Preview and PDF</h2>
            <p className="text-xs text-fg-subtle">Preview language follows the language you edit: {langNames[lang]}.</p>
          </div>
          <div className="flex items-center gap-0.5">
            <Tip label="Reload preview">
              <Button variant="ghost" size="icon-sm" onClick={() => setTick((t) => t + 1)} aria-label="Reload preview">
                <RotateCw />
              </Button>
            </Tip>
            <Tip label="Open in a new tab">
              <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="grid size-8 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-surface-3/70 hover:text-fg" aria-label="Open preview in a new tab">
                <ExternalLink className="size-4" />
              </a>
            </Tip>
          </div>
        </div>
        <div className="space-y-3 p-4">
          <label className="block">
            <span className={labelClass}>Format</span>
            <select value={format} onChange={(e) => setFormat(e.target.value as KankotriFormat)} className={cn(selectClass, "mt-1.5")} disabled={generating}>
              {kankotriFormats.map((f) => (
                <option key={f} value={f}>
                  {formatNames[f]}
                </option>
              ))}
            </select>
            <span className="mt-1 block text-xs text-fg-subtle">{formatHints[format]}</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className={labelClass}>Size</span>
              <select value={size} onChange={(e) => setSize(e.target.value as KankotriSize)} className={cn(selectClass, "mt-1.5")} disabled={generating}>
                {(Object.keys(kankotriSizes) as KankotriSize[]).map((k) => (
                  <option key={k} value={k}>
                    {kankotriSizes[k].label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={labelClass}>PDF language</span>
              <select value={locale} onChange={(e) => setPdfLang(e.target.value as Lang)} className={cn(selectClass, "mt-1.5")} disabled={generating}>
                {(Object.keys(langNames) as Lang[]).map((l) => (
                  <option key={l} value={l}>
                    {langNames[l]}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="text-xs text-fg-subtle">Uses the project&apos;s saved design, website content (names, wording, families, contacts) and functions. The QR code appears once the website is published.</p>
          {dirty && <Notice tone="warning">You have unsaved text changes. The preview and the PDF use the last saved texts.</Notice>}
          <Button onClick={generate} pending={generating} className="w-full">
            <FileText aria-hidden /> {generating ? `Generating… ${elapsed}s (up to 30s)` : "Generate PDF"}
          </Button>
          {generating && <p className="text-xs text-fg-subtle">Rendering the pages. You can keep editing; the PDF uses the texts saved before you pressed Generate.</p>}
          {result && (
            <div className="space-y-2" role="status" aria-live="polite">
              <Notice tone={result.kind === "error" ? "error" : result.kind === "warning" ? "warning" : "success"}>{result.text}</Notice>
              {result.url && (
                <a href={result.url} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline">
                  <Download className="size-4" aria-hidden /> Download PDF
                </a>
              )}
            </div>
          )}
        </div>
      </section>
      <iframe key={`${previewUrl}|${tick}`} src={previewUrl} title="Kankotri preview" className={cn("w-full rounded-xl border border-line bg-surface-3", inDrawer ? "h-[60dvh]" : "h-[min(70dvh,760px)]")} />
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_420px] 2xl:grid-cols-[minmax(0,1fr)_520px]">
      <KankotriContentEditor
        {...editor}
        lang={lang}
        onLangChange={setLang}
        onSaved={() => setTick((t) => t + 1)}
        onDirtyChange={setDirty}
        onOpenPreview={() => setPreviewOpen(true)}
      />
      <aside className="hidden lg:block">
        {desktop && <div className="sticky top-[4.5rem] max-h-[calc(100dvh-5.5rem)] overflow-y-auto">{panel(false)}</div>}
      </aside>
      <Modal open={previewOpen && !desktop} onOpenChange={setPreviewOpen} title="Preview and PDF" description={`Language: ${langNames[lang]}`} side="right">
        {panel(true)}
      </Modal>
    </div>
  );
}
