"use client";

import { useRef, useState, useTransition } from "react";
import { PhoneFrame } from "@/components/marketing/ui";
import { useRouter } from "next/navigation";
import { ExternalLink, RotateCcw } from "lucide-react";
import { saveTemplateVersion, setTemplateStatus } from "@/features/templates/actions";
import { builtInThemes } from "@/templates/themes";
import type { TemplateConfig, ThemeKey } from "@/templates/engine/types";
import { TokenSectionEditor } from "@/components/admin/design-editor";
import { Button, Card, inputClass, Notice } from "@/components/admin/ui";

export function TemplateEditor({ themeKey, initial, status }: { themeKey: ThemeKey; initial: TemplateConfig; status: string | null }) {
  const router = useRouter();
  const [config, setConfig] = useState(initial);
  const [changelog, setChangelog] = useState("");
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const frame = useRef<HTMLIFrameElement>(null);
  const dirty = JSON.stringify(config) !== JSON.stringify(initial);

  const save = () =>
    start(async () => {
      const r = await saveTemplateVersion(themeKey, config, changelog);
      if (r.error) setMsg({ tone: "error", text: r.error });
      else {
        setMsg({ tone: "success", text: `Saved as version ${r.version}.` });
        setChangelog("");
        frame.current?.contentWindow?.location.reload();
        router.refresh();
      }
    });

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
      <Card title="Design">
        <div className="space-y-6 p-5">
          <TokenSectionEditor value={config} onChange={setConfig} />
          <div className="flex flex-wrap items-center gap-2 border-t border-black/[0.06] pt-5">
            <input value={changelog} onChange={(e) => setChangelog(e.target.value)} maxLength={300} placeholder="What changed? (optional)" className={`${inputClass} max-w-sm flex-1`} aria-label="Change note" />
            <Button onClick={save} pending={pending} disabled={!dirty}>
              {pending ? "Saving…" : "Save new version"}
            </Button>
            <Button variant="ghost" onClick={() => setConfig(builtInThemes[themeKey])} title="Reset editor to the built-in design">
              <RotateCcw className="size-4" /> Built-in
            </Button>
          </div>
          {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
          {status && (
            <div className="flex items-center gap-2 text-sm">
              <span className="text-black/55">Status:</span>
              {(["draft", "active", "archived"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={pending || s === status}
                  onClick={() => start(async () => {
                    const r = await setTemplateStatus(themeKey, s);
                    if (r.error) setMsg({ tone: "error", text: r.error });
                    router.refresh();
                  })}
                  className={s === status ? "rounded-full bg-ink px-2.5 py-0.5 text-xs text-white" : "rounded-full border border-black/10 px-2.5 py-0.5 text-xs hover:bg-black/[0.03]"}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </Card>

      <div className="xl:sticky xl:top-6 xl:self-start">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-black/55">Preview of saved version {dirty && "(save to update)"}</span>
          <a href={`/demo/${themeKey}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-kumkum hover:underline">
            Open <ExternalLink className="size-3.5" />
          </a>
        </div>
        <PhoneFrame className="mx-auto w-full max-w-[400px]" screenClassName="bg-white">
          <iframe ref={frame} src={`/demo/${themeKey}`} title="Template preview" className="h-full w-full" />
        </PhoneFrame>
      </div>
    </div>
  );
}
