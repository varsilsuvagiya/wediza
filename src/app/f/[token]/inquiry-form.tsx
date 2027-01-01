"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Plus, Trash2, X } from "lucide-react";
import { saveDraft, submitForm, type PublicFormResult } from "@/features/inquiries/public-actions";
import { eventKindLabels, eventKinds, eventNamesOf, formLocales, type EventInput, type FieldDef, type FormLocale, type FormSchema, type Localized } from "@/features/inquiries/form-schema";
import { uiStrings, type UiStrings } from "@/features/inquiries/ui-strings";
import { cn } from "@/lib/utils";
import { mapsSearchUrl, safeHttpsUrl } from "@/templates/kankotri/traditional/maps";
import { PrepareError, prepareImage, uploadPhoto } from "@/lib/image-upload";

type Upload = { id: string; field: string; url: string | null };
type Data = Record<string, unknown>;

const localeNames: Record<FormLocale, string> = { en: "English", gu: "ગુજરાતી", hi: "हिंदी" };

const input =
  "h-12 w-full rounded-xl border border-hairline bg-paper px-4 text-base outline-none transition-shadow placeholder:text-black/30 focus:border-kumkum focus:ring-4 focus:ring-kumkum/10 aria-[invalid=true]:border-red-400";

export function InquiryForm({
  token, locale, schema, initialData, initialUploads, customerName,
}: {
  token: string; locale: FormLocale; schema: FormSchema; initialData: Data; initialUploads: Upload[]; customerName: string;
}) {
  const t = uiStrings(locale);
  // Only the wedding form has no suggested names; any other form is headed by its own details section ("Baby shower details").
  const title = (eventNamesOf(schema) && schema.sections.find((s) => s.key === "wedding")?.title[locale]) || t.title;
  const router = useRouter();
  const [data, setData] = useState<Data>(initialData);
  const [uploads, setUploads] = useState<Upload[]>(initialUploads);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "dirty" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, startSubmit] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Data sent to the server: only enabled fields, file fields derived from current uploads. */
  const payload = useCallback((): Data => {
    const out: Data = {};
    for (const s of schema.sections) {
      for (const f of s.fields) {
        if (!f.enabled) continue;
        if (f.type === "files") out[f.key] = uploads.filter((u) => u.field === f.key).map((u) => u.id);
        else if (data[f.key] !== undefined) out[f.key] = data[f.key];
      }
    }
    return out;
  }, [data, uploads, schema]);

  const describe = useCallback((r: PublicFormResult) => {
    if (r.ok) return null;
    return { rate_limited: t.errRate, server: t.errServer, invalid: t.errInvalidLink, validation: t.errForm }[r.error];
  }, [t]);

  const save = useCallback(async () => {
    setStatus("saving");
    const r = await saveDraft(token, payload());
    if (r.ok) {
      setStatus("saved");
    } else {
      setStatus("error");
      setMessage(describe(r));
      if (r.error === "invalid") router.refresh();
    }
  }, [token, payload, describe, router]);

  // Autosave 2.5s after the last change.
  useEffect(() => {
    if (status !== "dirty") return;
    timer.current = setTimeout(save, 2500);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [status, data, uploads, save]);

  // Local backup of unsaved typing: a reload or closed tab inside the 2.5s autosave window
  // restores it from this browser, then autosave sends it to the server.
  const backupKey = `wediza-form:${token.slice(0, 16)}`;
  useEffect(() => {
    try {
      const raw = localStorage.getItem(backupKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as Data;
      if (JSON.stringify(saved) === JSON.stringify(initialData)) return localStorage.removeItem(backupKey);
      // localStorage is browser-only, so the restore has to happen after mount (not during render).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setData(saved);
      setStatus("dirty");
    } catch {}
    // Runs once on mount: only the first render's server data is compared.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try {
      if (status === "dirty") localStorage.setItem(backupKey, JSON.stringify(data));
      else if (status === "saved") localStorage.removeItem(backupKey);
    } catch {}
  }, [status, data, backupKey]);

  // Save straight away when the tab is hidden (app switch on a phone).
  useEffect(() => {
    if (status !== "dirty") return;
    const flush = () => {
      if (document.visibilityState !== "hidden") return;
      if (timer.current) clearTimeout(timer.current);
      void save();
    };
    document.addEventListener("visibilitychange", flush);
    return () => document.removeEventListener("visibilitychange", flush);
  }, [status, save]);

  const set = (key: string, value: unknown) => {
    setData((d) => ({ ...d, [key]: value }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => k !== key && !k.startsWith(`${key}.`))));
    setStatus("dirty");
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (timer.current) clearTimeout(timer.current);
    setMessage(null);
    startSubmit(async () => {
      const r = await submitForm(token, payload());
      if (r.ok) {
        try { localStorage.removeItem(backupKey); } catch {}
        router.refresh();
        return;
      }
      setMessage(describe(r));
      if (r.error === "validation" && r.fieldErrors) {
        setErrors(r.fieldErrors);
        const first = Object.keys(r.fieldErrors)[0]?.split(".")[0];
        if (first) document.getElementById(`field-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      if (r.error === "invalid") router.refresh();
    });
  };

  return (
    <form onSubmit={onSubmit} noValidate>
      <header className="text-center">
        <h1 className="font-display text-[2.6rem] leading-tight">{title}</h1>
        {customerName && <p className="mt-2 text-muted-foreground">{t.hello}, {customerName}</p>}
        <p className="mx-auto mt-4 max-w-lg text-[0.95rem] leading-relaxed text-muted-foreground">{t.intro}</p>
        <nav className="mt-5 flex justify-center gap-1" aria-label={t.language}>
          {formLocales.map((l) => (
            <a
              key={l}
              href={`?lang=${l}`}
              lang={l}
              aria-current={l === locale ? "true" : undefined}
              className={cn("rounded-full px-3 py-1 text-sm", l === locale ? "bg-ink text-ivory" : "text-ink/60 hover:text-ink")}
            >
              {localeNames[l]}
            </a>
          ))}
        </nav>
      </header>

      <div className="mt-10 space-y-6">
        {schema.sections.map((section) => {
          const fields = section.fields.filter((f) => f.enabled);
          if (fields.length === 0) return null;
          return (
            <fieldset key={section.key} className="rounded-3xl border border-hairline bg-paper/60 p-5 sm:p-7">
              <legend className="font-display px-2 text-2xl">{section.title[locale]}</legend>
              <div className="mt-2 space-y-5">
                {fields.map((field) => (
                  <FieldInput
                    key={field.key}
                    field={field}
                    locale={locale}
                    t={t}
                    value={data[field.key]}
                    errors={errors}
                    onChange={(v) => set(field.key, v)}
                    place={field.key === "maps_url" ? { name: typeof data.venue_name === "string" ? data.venue_name : "", address: typeof data.venue_address === "string" ? data.venue_address : "" } : undefined}
                    uploads={uploads.filter((u) => u.field === field.key)}
                    token={token}
                    onUploadsChange={(next) => {
                      setUploads((all) => [...all.filter((u) => u.field !== field.key), ...next]);
                      setStatus("dirty");
                    }}
                  />
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className="sticky bottom-0 mt-8 -mx-4 border-t border-hairline bg-ivory/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
        {message && (
          <p role="alert" className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {message}
          </p>
        )}
        <div className="flex items-center gap-3">
          <button type="button" onClick={save} disabled={status === "saving" || submitting} className="h-12 rounded-full border border-ink/15 bg-paper px-5 text-sm font-medium disabled:opacity-50">
            {status === "saving" ? t.saving : t.save}
          </button>
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {status === "saved" ? t.saved : ""}
          </span>
          <button type="submit" disabled={submitting} className="ml-auto inline-flex h-12 items-center gap-2 rounded-full bg-kumkum px-6 text-sm font-medium text-primary-foreground hover:bg-kumkum-deep disabled:opacity-60">
            {submitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {submitting ? t.submitting : t.submit}
          </button>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground">{t.privacy}</p>
      </div>
    </form>
  );
}

function FieldInput({
  field, locale, t, value, errors, onChange, uploads, token, onUploadsChange, place,
}: {
  field: FieldDef; locale: FormLocale; t: UiStrings; value: unknown; errors: Record<string, string>;
  onChange: (v: unknown) => void; uploads: Upload[]; token: string; onUploadsChange: (u: Upload[]) => void;
  /** The venue typed so far, for the map field's "find it" link. */
  place?: { name: string; address: string };
}) {
  const id = `field-${field.key}`;
  const error = errors[field.key];
  const errText = error ? (error === "required" ? t.errRequired : t.errInvalid) : null;
  const common = { id, name: field.key, "aria-invalid": !!error || undefined, "aria-describedby": error ? `${id}-error` : undefined };
  const str = typeof value === "string" ? value : "";

  let control: React.ReactNode;
  switch (field.type) {
    case "textarea":
      control = <textarea {...common} rows={4} value={str} onChange={(e) => onChange(e.target.value)} className={cn(input, "h-auto py-3")} />;
      break;
    case "multiselect": {
      const selected = Array.isArray(value) ? (value as string[]) : [];
      control = (
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby={`${id}-label`}>
          {field.options?.map((o) => {
            const on = selected.includes(o.value);
            return (
              <button
                key={o.value}
                type="button"
                aria-pressed={on}
                onClick={() => onChange(on ? selected.filter((v) => v !== o.value) : [...selected, o.value])}
                className={cn("rounded-full border px-4 py-2 text-sm transition-colors", on ? "border-kumkum bg-kumkum text-primary-foreground" : "border-hairline bg-paper hover:border-ink/30")}
              >
                {o.label[locale]}
              </button>
            );
          })}
        </div>
      );
      break;
    }
    case "select":
      control = (
        <select {...common} value={str} onChange={(e) => onChange(e.target.value)} className={input}>
          <option value="" />
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label[locale]}
            </option>
          ))}
        </select>
      );
      break;
    case "events":
      control = <EventsEditor value={Array.isArray(value) ? (value as Partial<EventInput>[]) : []} onChange={onChange} names={field.eventNames} locale={locale} t={t} errors={errors} />;
      break;
    case "files":
      control = <FilesInput field={field} t={t} token={token} uploads={uploads} onChange={onUploadsChange} />;
      break;
    default: {
      const type = { email: "email", phone: "tel", date: "date", time: "time", url: "url", text: "text" }[field.type] ?? "text";
      control = (
        <input
          {...common}
          type={type}
          inputMode={field.type === "phone" ? "tel" : undefined}
          autoComplete={field.type === "email" ? "email" : field.type === "phone" ? "tel" : undefined}
          value={str}
          onChange={(e) => onChange(e.target.value)}
          className={input}
        />
      );
    }
  }

  return (
    <div id={field.type === "events" || field.type === "files" || field.type === "multiselect" ? id : undefined}>
      <label id={`${id}-label`} htmlFor={id} className="flex items-baseline gap-2 text-[0.95rem] font-medium">
        {field.label[locale]}
        <span className="text-xs font-normal text-muted-foreground">{field.required ? `· ${t.required}` : ""}</span>
      </label>
      {field.help && <p className="mt-0.5 text-sm text-muted-foreground">{field.help[locale]}</p>}
      <div className="mt-2">{control}</div>
      {field.type === "url" && field.key === "maps_url" && <MapLinkHelp t={t} value={str} name={place?.name} address={place?.address} />}
      {errText && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">
          {errText}
        </p>
      )}
    </div>
  );
}

function EventsEditor({
  value, onChange, names, locale, t, errors,
}: {
  value: Partial<EventInput>[]; onChange: (v: Partial<EventInput>[]) => void;
  /** Suggested functions of a non-wedding form; empty means free text only. Absent: the wedding kinds. */
  names?: Localized[]; locale: FormLocale; t: UiStrings; errors: Record<string, string>;
}) {
  const update = (i: number, patch: Partial<EventInput>) => onChange(value.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  /** Row whose free name is being typed: it stays on "Other function" even while the text equals a suggestion. */
  const [typing, setTyping] = useState<number | null>(null);
  const suggested = (ev: Partial<EventInput>, i: number) => (typing === i ? -1 : (names ?? []).findIndex((n) => n.en === ev.name));
  const added = (): Partial<EventInput> => {
    if (!names) return { kind: value.length === 0 ? "ceremony" : "custom" };
    return { kind: "custom", name: names.find((n) => !value.some((ev) => ev.name === n.en))?.en ?? "" };
  };
  const err = (i: number, k: string) => !!errors[`events.${i}.${k}`];

  return (
    <div className="space-y-4">
      {value.map((ev, i) => (
        <div key={i} className="rounded-2xl border border-hairline bg-paper p-4">
          <div className="flex items-center gap-3">
            {!names ? (
              <select
                aria-label={t.eventType}
                value={ev.kind ?? "ceremony"}
                onChange={(e) => update(i, { kind: e.target.value as EventInput["kind"] })}
                className={cn(input, "h-11 flex-1 font-medium")}
              >
                {eventKinds.map((k) => (
                  <option key={k} value={k}>
                    {eventKindLabels[k][locale]}
                  </option>
                ))}
              </select>
            ) : names.length > 0 ? (
              <select
                aria-label={t.eventType}
                value={suggested(ev, i)}
                onChange={(e) => update(i, { kind: "custom", name: names[Number(e.target.value)]?.en ?? "" })}
                className={cn(input, "h-11 flex-1 font-medium")}
              >
                {names.map((n, j) => (
                  <option key={j} value={j}>
                    {n[locale]}
                  </option>
                ))}
                <option value={-1}>{eventKindLabels.custom[locale]}</option>
              </select>
            ) : (
              <input aria-label={t.eventType} placeholder={t.eventType} maxLength={80} value={ev.name ?? ""} onChange={(e) => update(i, { kind: "custom", name: e.target.value })} className={cn(input, "h-11 flex-1 font-medium")} />
            )}
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="grid size-11 place-items-center rounded-xl text-muted-foreground hover:bg-red-50 hover:text-red-600" aria-label={t.removeEvent}>
              <Trash2 className="size-4" />
            </button>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {names && names.length > 0 && suggested(ev, i) < 0 && (
              <div className="sm:col-span-3" onFocus={() => setTyping(i)} onBlur={() => setTyping(null)}>
                <Mini label={t.eventName} value={ev.name} onChange={(v) => update(i, { kind: "custom", name: v })} />
              </div>
            )}
            {!names && ev.kind === "custom" && <Mini label={t.eventName} className="sm:col-span-3" value={ev.name} onChange={(v) => update(i, { name: v })} />}
            <Mini label={t.date} type="date" value={ev.date} onChange={(v) => update(i, { date: v })} invalid={err(i, "date")} />
            <Mini label={t.start} type="time" value={ev.start_time} onChange={(v) => update(i, { start_time: v })} invalid={err(i, "start_time")} />
            <Mini label={t.end} type="time" value={ev.end_time} onChange={(v) => update(i, { end_time: v })} invalid={err(i, "end_time")} />
            <Mini label={t.venue} className="sm:col-span-3" value={ev.venue} onChange={(v) => update(i, { venue: v })} />
            <Mini label={t.address} className="sm:col-span-3" value={ev.address} onChange={(v) => update(i, { address: v })} />
            <div className="sm:col-span-3">
              <Mini label={t.mapsLink} type="url" value={ev.maps_url} onChange={(v) => update(i, { maps_url: v })} invalid={err(i, "maps_url")} />
              <MapLinkHelp t={t} value={ev.maps_url ?? ""} name={ev.venue} address={ev.address} compact />
            </div>
            <Mini label={t.dressCode} className="sm:col-span-3" value={ev.dress_code} onChange={(v) => update(i, { dress_code: v })} />
            <Mini label={t.description} className="sm:col-span-3" value={ev.description} onChange={(v) => update(i, { description: v })} />
          </div>
        </div>
      ))}
      {value.length < 20 && (
        <button
          type="button"
          onClick={() => onChange([...value, added()])}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-dashed border-ink/25 px-5 text-sm font-medium hover:border-kumkum hover:text-kumkum"
        >
          <Plus className="size-4" aria-hidden /> {t.addEvent}
        </button>
      )}
    </div>
  );
}

/** How to get the Google Maps link, a search for the typed venue, and a check of the pasted link. */
function MapLinkHelp({ t, value, name, address, compact }: { t: UiStrings; value: string; name?: string; address?: string; compact?: boolean }) {
  const v = value.trim();
  const ok = safeHttpsUrl(v);
  const find = mapsSearchUrl(name, address) ?? "https://www.google.com/maps";
  return (
    <div className="mt-1.5 space-y-1 text-xs text-muted-foreground">
      {!compact && <p>{t.mapsHelp}</p>}
      {v && !ok && <p className="text-red-600">{t.mapsBad}</p>}
      <p className="flex flex-wrap gap-x-4 gap-y-1">
        <a href={find} target="_blank" rel="noopener noreferrer" className="font-medium text-kumkum hover:underline">
          {t.mapsFind} ↗
        </a>
        {ok && (
          <a href={ok} target="_blank" rel="noopener noreferrer" className="font-medium text-kumkum hover:underline">
            {t.mapsCheck} ↗
          </a>
        )}
      </p>
    </div>
  );
}

function Mini({ label, value, onChange, type = "text", className, invalid }: { label: string; value?: string; onChange: (v: string) => void; type?: string; className?: string; invalid?: boolean }) {
  return (
    <label className={cn("block text-xs text-muted-foreground", className)}>
      {label}
      <input type={type} value={value ?? ""} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid || undefined} className={cn(input, "mt-1 h-11 text-[0.95rem] text-ink")} />
    </label>
  );
}

function FilesInput({ field, t, token, uploads, onChange }: { field: FieldDef; t: UiStrings; token: string; uploads: Upload[]; onChange: (u: Upload[]) => void }) {
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);
  /** What the batch is doing right now: shrinking the photo in the browser, or sending it. */
  const [stage, setStage] = useState<{ phase: "preparing" | "uploading"; pct: number; index: number; total: number } | null>(null);
  const ref = useRef<HTMLInputElement>(null);
  const max = field.maxFiles ?? 10;
  // Tracks uploads across sequential async uploads in one batch, synced with props after render.
  const latest = useRef(uploads);
  useEffect(() => {
    latest.current = uploads;
  }, [uploads]);

  const errorText = (code: string) =>
    ({ unsupported_type: t.errFileType, unreadable: t.errFileType, heic: t.errHeic, too_large: t.errFileSize, too_many: t.errTooMany, rate_limited: t.errRate, network: t.errNetwork, timeout: t.errNetwork })[code] ?? t.errServer;

  async function handle(files: FileList) {
    setError(null);
    const room = max - latest.current.length;
    const list = Array.from(files).slice(0, Math.max(0, room));
    if (files.length > room) setError(t.errTooMany);
    for (const [i, original] of list.entries()) {
      setBusy((b) => b + 1);
      try {
        // Phone photos are often over Vercel's 4.5 MB request limit: shrink them here first (the server still validates).
        setStage({ phase: "preparing", pct: 0, index: i + 1, total: list.length });
        let file: File;
        try {
          file = await prepareImage(original);
        } catch (e) {
          setError(errorText(e instanceof PrepareError ? e.code : "unreadable"));
          continue;
        }
        setStage({ phase: "uploading", pct: 0, index: i + 1, total: list.length });
        const result = await uploadPhoto(token, field.key, file, (pct) => setStage((s) => (s ? { ...s, pct } : s)));
        if (!result.ok) setError(errorText(result.code));
        else {
          const json = result.json as { id: string; url: string };
          latest.current = [...latest.current, { id: json.id, field: field.key, url: json.url }];
          onChange(latest.current);
        }
      } catch {
        setError(t.errServer);
      } finally {
        setBusy((b) => b - 1);
      }
    }
    setStage(null);
  }

  async function remove(id: string) {
    const res = await fetch(`/api/f/${token}/upload?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      latest.current = latest.current.filter((u) => u.id !== id);
      onChange(latest.current);
    }
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {uploads.map((u) => (
          <div key={u.id} className="group relative aspect-square overflow-hidden rounded-xl bg-black/[0.04]">
            {/* eslint-disable-next-line @next/next/no-img-element -- short-lived signed URL, not optimisable */}
            {u.url && <img src={u.url} alt="" className="size-full object-cover" />}
            <button type="button" onClick={() => remove(u.id)} className="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/60 text-white" aria-label={t.remove}>
              <X className="size-4" />
            </button>
          </div>
        ))}
        {uploads.length < max && (
          <button
            type="button"
            onClick={() => ref.current?.click()}
            disabled={busy > 0}
            className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-ink/25 text-xs text-muted-foreground hover:border-kumkum hover:text-kumkum disabled:opacity-60"
          >
            {busy > 0 ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <ImagePlus className="size-5" aria-hidden />}
            <span role="status" aria-live="polite">
              {stage?.phase === "preparing" ? t.preparing : busy > 0 ? `${t.uploading} ${stage?.pct ?? 0}%` : t.addPhotos}
              {stage && stage.total > 1 ? ` (${stage.index}/${stage.total})` : ""}
            </span>
            {stage?.phase === "uploading" && (
              <span aria-hidden className="h-1 w-3/4 overflow-hidden rounded-full bg-ink/10">
                <span className="block h-full bg-kumkum transition-[width] duration-150" style={{ width: `${stage.pct}%` }} />
              </span>
            )}
          </button>
        )}
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          if (e.target.files?.length) handle(e.target.files);
          e.target.value = "";
        }}
      />
      <p className="mt-2 text-xs text-muted-foreground">
        {t.photosHint} {uploads.length}/{max}
      </p>
      {error && (
        <p role="alert" className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
