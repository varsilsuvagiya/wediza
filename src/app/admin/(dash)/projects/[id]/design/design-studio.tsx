"use client";

import { useMemo, useState, useTransition, type ReactNode } from "react";
import { PhoneFrame } from "@/components/marketing/ui";
import { CheckCircle2, ExternalLink, Eye, RotateCw, Undo2 } from "lucide-react";
import { saveCustomization } from "@/features/templates/actions";
import { resolveConfig } from "@/templates/engine/resolve";
import { buildOverrides } from "@/templates/engine/diff";
import type { KnownThemeKey, Overrides, TemplateConfig } from "@/templates/engine/types";
import { ColoursEditor, SectionsEditor, StyleEditor, ThemeSelect, TypographyEditor } from "@/components/admin/design-editor";
import { Badge, Button, inputClass, Notice } from "@/components/admin/ui";
import { Modal, Tip, toast, useConfirm } from "@/components/admin/overlays";
import { useUnsavedChanges } from "@/components/admin/unsaved-guard";
import { JumpLink } from "@/components/admin/jump-link";
import { cn } from "@/lib/utils";

type Froms = Pick<Overrides, "paletteFrom" | "typographyFrom" | "backgroundFrom" | "motionFrom">;
type Snapshot = { base: KnownThemeKey; froms: Froms; current: TemplateConfig };

const groups = [
  { id: "design-combine", label: "Combine" },
  { id: "design-colours", label: "Colours" },
  { id: "design-type", label: "Typography" },
  { id: "design-style", label: "Style" },
  { id: "design-sections", label: "Sections" },
] as const;

const langs = [
  { v: "en", label: "EN", name: "English" },
  { v: "gu", label: "GU", name: "Gujarati" },
  { v: "hi", label: "HI", name: "Hindi" },
];

export function DesignStudio({
  weddingId, configs, baseKeys, initialBase, initialOverrides, savedRevision, primaryLanguage,
}: {
  weddingId: string; configs: Record<KnownThemeKey, TemplateConfig>; /** Designs offered as the base; absent: all. */ baseKeys?: KnownThemeKey[]; initialBase: KnownThemeKey; initialOverrides: Overrides; savedRevision: number | null; primaryLanguage: string;
}) {
  const lookup = (k: KnownThemeKey) => configs[k];
  const confirm = useConfirm();

  // The last saved state. Discard restores exactly this; it moves forward only after a successful save.
  const [saved, setSaved] = useState<Snapshot>(() => {
    const froms: Froms = {
      paletteFrom: initialOverrides.paletteFrom,
      typographyFrom: initialOverrides.typographyFrom,
      backgroundFrom: initialOverrides.backgroundFrom,
      motionFrom: initialOverrides.motionFrom,
    };
    return { base: initialBase, froms, current: resolveConfig(initialBase, initialOverrides, lookup) };
  });
  const [revision, setRevision] = useState(savedRevision);
  const [base, setBase] = useState<KnownThemeKey>(saved.base);
  const [froms, setFroms] = useState<Froms>(saved.froms);
  // Editor shows the fully resolved design; only differences from base+froms are saved.
  const [current, setCurrent] = useState<TemplateConfig>(saved.current);
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [lang, setLang] = useState(primaryLanguage);
  const [frameKey, setFrameKey] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);

  const baseline = useMemo(() => resolveConfig(base, froms, lookup), [base, froms]); // eslint-disable-line react-hooks/exhaustive-deps
  const dirty = useMemo(() => JSON.stringify({ base, froms, current }) !== JSON.stringify(saved), [base, froms, current, saved]);
  useUnsavedChanges(dirty, "Your design changes have not been saved and will be lost.");

  /** Changing base or a source re-applies it, discarding fine-tuning of the affected group. */
  const applySources = (nextBase: KnownThemeKey, nextFroms: Froms, keepSections: boolean) => {
    const r = resolveConfig(nextBase, nextFroms, lookup);
    setCurrent({ ...r, sections: keepSections ? current.sections : r.sections });
  };

  const save = () => {
    if (pending || (!dirty && revision)) return; // first save is allowed even without edits
    start(async () => {
      const overrides = buildOverrides(froms, current, baseline, configs[base].sections);
      let r: Awaited<ReturnType<typeof saveCustomization>>;
      try {
        r = await saveCustomization(weddingId, base, overrides, note);
      } catch {
        // Network failure or server crash: same as a refused save, edits stay.
        r = { error: "The server could not be reached. Check your connection and try again." };
      }
      if (r.error) {
        // Edits stay exactly as they are; nothing is reset on failure.
        setError(r.error);
        toast("Design not saved", { type: "error", description: r.error });
        return;
      }
      setError(null);
      setSaved({ base, froms, current });
      setRevision(r.revision ?? null);
      setNote("");
      setFrameKey((k) => k + 1);
      toast(`Saved revision ${r.revision}`, { description: "The preview now shows this revision." });
    });
  };

  const discard = async () => {
    if (!(await confirm({ title: "Discard unsaved changes?", description: revision ? `The editor goes back to revision ${revision}.` : "The editor goes back to the design you started with.", confirmLabel: "Discard changes" }))) return;
    setBase(saved.base);
    setFroms(saved.froms);
    setCurrent(saved.current);
    setNote("");
    setError(null);
  };

  const fromSelect = (k: keyof Froms, label: string) => (
    <ThemeSelect
      id={k}
      label={label}
      value={froms[k]}
      allowEmpty="Same as base"
      onChange={(v) => {
        const next = { ...froms, [k]: v };
        setFroms(next);
        applySources(base, next, true);
      }}
    />
  );

  const previewProps = { weddingId, lang, setLang, frameKey, reload: () => setFrameKey((k) => k + 1), stale: dirty, revision };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_480px]">
      <div className="min-w-0">
        {/* Jump links (same page, so they never trigger the unsaved-changes guard). */}
        <nav aria-label="Design sections" className="sticky top-14 z-10 -mx-1 mb-4 flex items-center gap-1 overflow-x-auto bg-canvas/90 px-1 py-2 backdrop-blur-md">
          {groups.map((g) => (
            <JumpLink key={g.id} id={g.id} className="inline-flex h-7.5 shrink-0 items-center rounded-lg px-2.5 text-[0.82rem] text-fg-muted transition-colors hover:bg-surface-3/70 hover:text-fg">
              {g.label}
            </JumpLink>
          ))}
          <Button variant="secondary" size="sm" className="ml-auto lg:hidden" onClick={() => setPreviewOpen(true)}>
            <Eye aria-hidden /> Preview
          </Button>
        </nav>

        <div className="space-y-5">
          <Section id="design-combine" title="Combine designs" hint="Start from one design and borrow colours, type, background or animation from others. Per-section designs are under Sections.">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <ThemeSelect
                id="base"
                label="Base design"
                value={base}
                keys={baseKeys}
                onChange={(v) => {
                  if (!v) return;
                  setBase(v);
                  applySources(v, froms, false);
                }}
              />
              {fromSelect("paletteFrom", "Colours from")}
              {fromSelect("typographyFrom", "Typography from")}
              {fromSelect("backgroundFrom", "Background from")}
              {fromSelect("motionFrom", "Animation from")}
            </div>
          </Section>
          <Section id="design-colours" title="Colours">
            <ColoursEditor value={current} onChange={setCurrent} />
          </Section>
          <Section id="design-type" title="Typography">
            <TypographyEditor value={current} onChange={setCurrent} />
          </Section>
          <Section id="design-style" title="Style">
            <StyleEditor value={current} onChange={setCurrent} />
          </Section>
          <Section id="design-sections" title="Sections">
            <SectionsEditor value={current} onChange={setCurrent} />
          </Section>
        </div>

        {/* Sticky save bar: state, note, discard, save. */}
        <div className="sticky bottom-3 z-10 mt-5 rounded-xl border border-line bg-surface/95 shadow-[0_8px_24px_-12px_rgb(40_20_10/0.25)] backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
            <div className="flex min-w-36 items-center gap-2 text-[0.82rem]" role="status" aria-live="polite">
              {dirty ? (
                <Badge tone="warning" dot>
                  Unsaved changes
                </Badge>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-fg-subtle">
                  <CheckCircle2 className="size-4 text-success" aria-hidden />
                  {revision ? `Saved · revision ${revision}` : "No design saved yet"}
                </span>
              )}
            </div>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={300}
              placeholder="Revision note (optional)"
              className={cn(inputClass, "h-8.5 min-w-40 flex-1")}
              aria-label="Revision note"
              disabled={pending}
            />
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={discard} disabled={!dirty || pending}>
                <Undo2 aria-hidden /> Discard
              </Button>
              <Button onClick={save} pending={pending} disabled={!dirty && !!revision}>
                {pending ? "Saving…" : revision ? "Save revision" : "Save design"}
              </Button>
            </div>
          </div>
          {error && (
            <div className="border-t border-line px-3 py-2.5">
              <Notice tone="error">Not saved: {error} Your changes are still here.</Notice>
            </div>
          )}
        </div>
      </div>

      {/* Desktop: sticky preview. Smaller screens: the same panel in a drawer. */}
      <aside className="hidden lg:block">
        <div className="sticky top-[4.5rem]">
          <PreviewPanel {...previewProps} />
        </div>
      </aside>
      <Modal open={previewOpen} onOpenChange={setPreviewOpen} title="Preview" description={revision ? `Revision ${revision}, as last saved` : "Nothing saved yet"} side="right">
        <PreviewPanel {...previewProps} inDrawer />
      </Modal>
    </div>
  );
}

function Section({ id, title, hint, children }: { id: string; title: string; hint?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-28 rounded-xl border border-line bg-surface">
      <div className="border-b border-line px-5 py-3">
        <h2 id={`${id}-h`} className="text-[0.9rem] font-semibold">
          {title}
        </h2>
        {hint && <p className="mt-0.5 text-xs text-fg-subtle">{hint}</p>}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function PreviewPanel({ weddingId, lang, setLang, frameKey, reload, stale, revision, inDrawer = false }: { weddingId: string; lang: string; setLang: (l: string) => void; frameKey: number; reload: () => void; stale: boolean; revision: number | null; inDrawer?: boolean }) {
  const src = `/preview/project/${weddingId}?lang=${lang}`;
  return (
    <div className="space-y-3">
      <div className={cn("flex items-center gap-2", inDrawer ? "justify-end" : "justify-between")}>
        {!inDrawer && (
          <div>
            <p className="text-[0.9rem] font-semibold">Preview</p>
            <p className="text-xs text-fg-subtle">{revision ? `Revision ${revision}, as last saved` : "Nothing saved yet"}</p>
          </div>
        )}
        <div className="flex items-center gap-1">
          <div className="flex rounded-lg border border-line-strong bg-surface p-0.5" role="group" aria-label="Preview language">
            {langs.map((l) => (
              <button
                key={l.v}
                type="button"
                onClick={() => setLang(l.v)}
                aria-pressed={lang === l.v}
                aria-label={l.name}
                className={cn("h-6.5 rounded-md px-2 text-xs font-medium transition-colors", lang === l.v ? "bg-primary-soft text-primary" : "text-fg-muted hover:text-fg")}
              >
                {l.label}
              </button>
            ))}
          </div>
          <Tip label="Reload preview">
            <Button variant="ghost" size="icon-sm" onClick={reload} aria-label="Reload preview">
              <RotateCw />
            </Button>
          </Tip>
          <Tip label="Open in a new tab">
            <a href={src} target="_blank" rel="noopener noreferrer" className="grid size-8 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-surface-3/70 hover:text-fg" aria-label="Open preview in a new tab">
              <ExternalLink className="size-4" />
            </a>
          </Tip>
        </div>
      </div>
      {stale && (
        <Notice tone="warning">Showing the last saved revision. Save to see your changes here.</Notice>
      )}
      <PhoneFrame className="mx-auto w-full max-w-[360px] 2xl:max-w-[400px]" screenClassName="bg-surface">
        <iframe key={`${frameKey}-${lang}`} src={src} title="Design preview" className="h-full w-full" />
      </PhoneFrame>
    </div>
  );
}
