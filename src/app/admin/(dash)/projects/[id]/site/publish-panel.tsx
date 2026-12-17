"use client";

import { useConfirm } from "@/components/admin/overlays";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Download, ExternalLink } from "lucide-react";
import { publishSite, setExpiry, unpublishSite } from "@/features/site/actions";
import { formatDate } from "@/lib/format";
import { Button, Card, Field, inputClass, Notice } from "@/components/admin/ui";

export function PublishPanel({
  weddingId, hasDesign, initialSlug, visibility: initialVisibility, hasPassword, publishedAt, expiresAt, siteUrl,
}: {
  weddingId: string; hasDesign: boolean; initialSlug: string; visibility: "public" | "unlisted" | "password"; hasPassword: boolean;
  publishedAt: string | null; expiresAt: string | null; siteUrl: string;
}) {
  const router = useRouter();
  const [slug, setSlug] = useState(initialSlug);
  const [visibility, setVisibility] = useState(initialVisibility);
  const [password, setPassword] = useState("");
  const [expiry, setExpiryValue] = useState(expiresAt ? new Date(new Date(expiresAt).getTime() + 330 * 60_000).toISOString().slice(0, 10) : "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();
  const confirm = useConfirm();
  const url = `${siteUrl}/w/${initialSlug}`;

  const publish = () =>
    start(async () => {
      setMsg(null);
      setErrors({});
      const r = await publishSite(weddingId, { slug, visibility, password: password || undefined });
      if (r.error) {
        setErrors(r.fieldErrors ?? {});
        setMsg({ tone: "error", text: r.error });
      } else {
        setPassword("");
        setMsg({ tone: "success", text: publishedAt ? "Republished. Changes are live." : "Published!" });
        router.refresh();
      }
    });

  return (
    <Card title="Publish">
      <div className="space-y-4 p-5">
        {publishedAt ? (
          <div className="rounded-lg bg-success-soft p-3 text-sm text-success">
            <p className="font-medium">Live since {formatDate(publishedAt)}</p>
            <div className="mt-2 flex items-center gap-2">
              <a href={url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate font-mono text-xs underline">
                {url}
              </a>
              <button type="button" onClick={async () => { await navigator.clipboard.writeText(url); setCopied(true); }} className="grid size-7 place-items-center rounded hover:bg-success-soft" aria-label="Copy link">
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              </button>
              <a href={url} target="_blank" rel="noopener noreferrer" className="grid size-7 place-items-center rounded hover:bg-success-soft" aria-label="Open site">
                <ExternalLink className="size-3.5" />
              </a>
            </div>
          </div>
        ) : (
          <Notice>Not published yet.</Notice>
        )}
        {!hasDesign && <Notice tone="error">Save a design first (Design page).</Notice>}

        <Field label="Address" name="slug" error={errors.slug} hint={`${siteUrl}/w/${slug || "…"}`}>
          <input id="slug" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} className={inputClass} aria-invalid={!!errors.slug} />
        </Field>
        <Field label="Visibility" name="visibility">
          <select id="visibility" value={visibility} onChange={(e) => setVisibility(e.target.value as typeof visibility)} className={inputClass}>
            <option value="unlisted">Unlisted: anyone with the link, hidden from search</option>
            <option value="password">Password protected</option>
            <option value="public">Public: can appear in search engines</option>
          </select>
        </Field>
        {visibility === "password" && (
          <Field label={hasPassword ? "New password (leave blank to keep)" : "Password"} name="password" error={errors.password}>
            <input id="password" type="text" autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} aria-invalid={!!errors.password} />
          </Field>
        )}
        <div className="flex flex-wrap gap-2">
          <Button onClick={publish} pending={pending} disabled={!hasDesign}>
            {pending ? "Publishing…" : publishedAt ? "Republish changes" : "Publish site"}
          </Button>
          {publishedAt && (
            <Button
              variant="danger"
              disabled={pending}
              onClick={async () => {
                if (!(await confirm({ title: "Take the site offline?", description: "The link will stop working until you publish again.", confirmLabel: "Unpublish" }))) return;
                start(async () => {
                  const r = await unpublishSite(weddingId);
                  setMsg(r.error ? { tone: "error", text: r.error } : { tone: "success", text: "Site taken offline." });
                });
              }}
            >
              Unpublish
            </Button>
          )}
        </div>
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}

        <div className="border-t border-line pt-4">
          <Field label="Hosting expires" name="expiry" hint="Blank = never. Set automatically from the package on first publish.">
            <div className="flex gap-2">
              <input id="expiry" type="date" value={expiry} onChange={(e) => setExpiryValue(e.target.value)} className={inputClass} />
              <Button
                variant="secondary"
                disabled={pending}
                onClick={() => start(async () => {
                  const r = await setExpiry(weddingId, expiry || null);
                  setMsg(r.error ? { tone: "error", text: r.error } : { tone: "success", text: "Expiry saved." });
                })}
              >
                Save
              </Button>
            </div>
          </Field>
        </div>

        {publishedAt && (
          <div className="border-t border-line pt-4">
            <p className="text-sm font-medium">QR code</p>
            {/* eslint-disable-next-line @next/next/no-img-element -- authenticated route */}
            <img src={`/api/admin/qr/${weddingId}?format=svg`} alt={`QR code for ${url}`} className="mt-3 size-36 rounded border border-line bg-surface p-2" />
            <div className="mt-2 flex gap-3 text-sm">
              <a href={`/api/admin/qr/${weddingId}?format=png&download=1`} className="inline-flex items-center gap-1 text-kumkum hover:underline">
                <Download className="size-3.5" /> PNG
              </a>
              <a href={`/api/admin/qr/${weddingId}?format=svg&download=1`} className="inline-flex items-center gap-1 text-kumkum hover:underline">
                <Download className="size-3.5" /> SVG (print)
              </a>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
