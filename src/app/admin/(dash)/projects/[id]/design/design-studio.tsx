"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { PhoneFrame } from "@/components/marketing/ui";
import { useRouter } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { saveCustomization } from "@/features/templates/actions";
import { resolveConfig } from "@/templates/engine/resolve";
import { buildOverrides } from "@/templates/engine/diff";
import type { Overrides, TemplateConfig, ThemeKey } from "@/templates/engine/types";
import { ThemeSelect, TokenSectionEditor } from "@/components/admin/design-editor";
import { Button, Card, inputClass, Notice } from "@/components/admin/ui";

type Froms = Pick<Overrides, "paletteFrom" | "typographyFrom" | "backgroundFrom" | "motionFrom">;

export function DesignStudio({
  weddingId, configs, initialBase, initialOverrides, hasSaved, primaryLanguage,
}: {
  weddingId: string; configs: Record<ThemeKey, TemplateConfig>; initialBase: ThemeKey; initialOverrides: Overrides; hasSaved: boolean; primaryLanguage: string;
}) {
  const router = useRouter();
  const lookup = (k: ThemeKey) => configs[k];
  const [base, setBase] = useState<ThemeKey>(initialBase);
  const [froms, setFroms] = useState<Froms>({
    paletteFrom: initialOverrides.paletteFrom,
    typographyFrom: initialOverrides.typographyFrom,
    backgroundFrom: initialOverrides.backgroundFrom,
    motionFrom: initialOverrides.motionFrom,
  });
  // Editor shows the fully resolved design; only differences from base+froms are saved.
  const [current, setCurrent] = useState<TemplateConfig>(() => resolveConfig(initialBase, initialOverrides, lookup));
  const [note, setNote] = useState("");
  const [lang, setLang] = useState(primaryLanguage);
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [frameKey, setFrameKey] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);

  const baseline = useMemo(() => resolveConfig(base, froms, lookup), [base, froms]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Changing base or a source re-applies it, discarding fine-tuning of the affected group. */
  const applySources = (nextBase: ThemeKey, nextFroms: Froms, keepSections: boolean) => {
    const r = resolveConfig(nextBase, nextFroms, lookup);
    setCurrent({ ...r, sections: keepSections ? current.sections : r.sections });
  };

  const save = () =>
    start(async () => {
      const overrides = buildOverrides(froms, current, baseline, configs[base].sections);
      const r = await saveCustomization(weddingId, base, overrides, note);
      if (r.error) setMsg({ tone: "error", text: r.error });
      else {
        setMsg({ tone: "success", text: `Saved revision ${r.revision}.` });
        setNote("");
        setFrameKey((k) => k + 1);
        router.refresh();
      }
    });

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

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
      <div className="space-y-6">
        <Card title="Combine designs">
          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            <ThemeSelect
              id="base"
              label="Base design"
              value={base}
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
          <p className="px-5 pb-5 text-xs text-black/45">Section designs (e.g. a Rajwada hero on a Shwet base) are chosen per section below.</p>
        </Card>
        <Card title="Fine-tune">
          <div className="p-5">
            <TokenSectionEditor value={current} onChange={setCurrent} />
          </div>
        </Card>
        <Card>
          <div className="flex flex-wrap items-center gap-2 p-5">
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="Revision note (optional)" className={`${inputClass} max-w-sm flex-1`} aria-label="Revision note" />
            <Button onClick={save} disabled={pending}>
              {pending ? "Saving…" : hasSaved ? "Save new revision" : "Save design"}
            </Button>
          </div>
          {msg && (
            <div className="px-5 pb-5">
              <Notice tone={msg.tone}>{msg.text}</Notice>
            </div>
          )}
        </Card>
      </div>

      <div className="xl:sticky xl:top-6 xl:self-start">
        <div className="mb-2 flex items-center justify-between gap-2 text-sm">
          <span className="text-black/55">Latest saved revision</span>
          <span className="flex items-center gap-2">
            <select value={lang} onChange={(e) => setLang(e.target.value)} className="h-8 rounded-md border border-black/10 bg-white px-2 text-xs" aria-label="Preview language">
              <option value="en">English</option>
              <option value="gu">Gujarati</option>
              <option value="hi">Hindi</option>
            </select>
            <a href={`/preview/project/${weddingId}?lang=${lang}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-kumkum hover:underline">
              Open <ExternalLink className="size-3.5" />
            </a>
          </span>
        </div>
        <PhoneFrame className="mx-auto w-full max-w-[400px]" screenClassName="bg-white">
          <iframe key={`${frameKey}-${lang}`} ref={frame} src={`/preview/project/${weddingId}?lang=${lang}`} title="Design preview" className="h-full w-full" />
        </PhoneFrame>
      </div>
    </div>
  );
}
