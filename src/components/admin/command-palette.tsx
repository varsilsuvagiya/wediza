"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { CornerDownLeft, FileText, Loader2, Search, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { navItems } from "@/components/admin/nav";
import { confirmLeave } from "@/components/admin/unsaved-guard";
import { statusMeta, type WeddingStatus } from "@/lib/workflow";

type Result = { key: string; href: string; label: string; hint?: string; group: string; icon: React.ComponentType<{ className?: string }> };

type Api = {
  projects: { id: string; code: string; groom_name: string | null; bride_name: string | null; status: string; wedding_date: string | null }[];
  customers: { id: string; full_name: string; phone: string | null; city: string | null }[];
};

const EMPTY: Api = { projects: [], customers: [] };

/** ⌘K quick find: pages (instant, local) plus projects and customers (server search, debounced). */
export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [api, setApi] = useState<Api>({ projects: [], customers: [] });
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const term = q.trim();
  useEffect(() => {
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (res.ok) setApi(await res.json());
      } catch {
        /* aborted or offline: keep previous results */
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 180);
    return () => {
      ctrl.abort();
      window.clearTimeout(t);
    };
  }, [term]);
  // Short queries show pages only; stale server results are ignored rather than cleared in an effect.
  const found = term.length < 2 ? EMPTY : api;
  const busy = term.length >= 2 && loading;

  const results = useMemo<Result[]>(() => {
    const term = q.trim().toLowerCase();
    const pages = navItems
      .filter((n) => !term || n.label.toLowerCase().includes(term) || n.keywords?.includes(term))
      .map((n) => ({ key: n.href, href: n.href, label: n.label, group: "Pages", icon: n.icon }));
    const projects = found.projects.map((p) => ({
      key: `p-${p.id}`,
      href: `/admin/projects/${p.id}`,
      label: p.groom_name && p.bride_name ? `${p.groom_name} & ${p.bride_name}` : p.groom_name || p.bride_name || p.code,
      hint: `${p.code} · ${statusMeta[p.status as WeddingStatus]?.label ?? p.status}`,
      group: "Projects",
      icon: FileText,
    }));
    const customers = found.customers.map((c) => ({
      key: `c-${c.id}`,
      href: `/admin/customers/${c.id}`,
      label: c.full_name,
      hint: [c.phone, c.city].filter(Boolean).join(" · ") || undefined,
      group: "Customers",
      icon: User,
    }));
    return [...projects, ...customers, ...pages];
  }, [q, found]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = async (r: Result | undefined) => {
    if (!r) return;
    onOpenChange(false);
    if (!(await confirmLeave())) return; // an editor with unsaved changes asks first
    router.push(r.href);
  };

  let lastGroup = "";
  return (
    <Dialog.Root
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(o) => {
        if (!o) setQ("");
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="wz-fade fixed inset-0 z-50 bg-fg/20 backdrop-blur-[1px]" />
        <Dialog.Popup className="wz-pop fixed top-[12vh] left-1/2 z-50 flex max-h-[70vh] w-[36rem] max-w-[calc(100vw-1.5rem)] -translate-x-1/2 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_24px_64px_-12px_rgb(40_20_10/0.3)]">
          <Dialog.Title className="sr-only">Quick find</Dialog.Title>
          <div className="flex items-center gap-2.5 border-b border-line px-4">
            {busy ? <Loader2 className="size-4 shrink-0 animate-spin text-fg-subtle" aria-hidden /> : <Search className="size-4 shrink-0 text-fg-subtle" aria-hidden />}
            <input
              autoFocus
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setActive(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActive((a) => Math.min(results.length - 1, a + 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActive((a) => Math.max(0, a - 1));
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  go(results[active]);
                }
              }}
              placeholder="Search projects, customers or pages…"
              className="h-13 w-full bg-transparent text-[0.95rem] text-fg outline-none placeholder:text-fg-subtle"
              role="combobox"
              aria-expanded
              aria-controls="wz-palette-list"
              aria-activedescendant={results[active] ? `wz-opt-${active}` : undefined}
              aria-autocomplete="list"
            />
          </div>
          <ul ref={listRef} id="wz-palette-list" role="listbox" className="flex-1 overflow-y-auto p-1.5">
            {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-fg-subtle">{busy ? "Searching…" : "No matches."}</li>}
            {results.map((r, i) => {
              const header = r.group !== lastGroup;
              lastGroup = r.group;
              const Icon = r.icon;
              return (
                <li key={r.key} role="presentation">
                  {header && <p className="px-2.5 pt-2.5 pb-1 text-[0.7rem] font-medium text-fg-subtle">{r.group}</p>}
                  <div
                    id={`wz-opt-${i}`}
                    data-index={i}
                    role="option"
                    aria-selected={i === active}
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(r)}
                    className={cn("flex h-10 cursor-pointer items-center gap-3 rounded-lg px-2.5 text-sm", i === active ? "bg-primary-soft text-fg" : "text-fg-muted")}
                  >
                    <Icon className={cn("size-4 shrink-0", i === active ? "text-primary" : "text-fg-subtle")} />
                    <span className="truncate">{r.label}</span>
                    {r.hint && <span className="ml-auto truncate pl-3 text-xs text-fg-subtle">{r.hint}</span>}
                    {i === active && <CornerDownLeft className={cn("size-3.5 shrink-0 text-fg-subtle", !r.hint && "ml-auto")} aria-hidden />}
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center gap-4 border-t border-line bg-surface-2 px-4 py-2 text-[0.72rem] text-fg-subtle">
            <span>↑↓ to move</span>
            <span>Enter to open</span>
            <span>Esc to close</span>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
