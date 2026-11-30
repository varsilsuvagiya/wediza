"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";

/**
 * Sticky header: monogram on the left, a "Menu" pill on the right that opens a list of the
 * sections present on the page (items whose element isn't rendered are hidden).
 */
export function SiteNav({ monogram, items, labels }: { monogram: string; items: { id: string; label: string }[]; labels: { menu: string; close: string } }) {
  const [open, setOpen] = useState(false);
  const [present, setPresent] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => setPresent(items.map((i) => i.id).filter((i) => document.getElementById(i))), 0);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, items]);

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-[var(--w-line)] px-4 backdrop-blur" style={{ background: "color-mix(in oklab, var(--w-bg) 88%, transparent)" }}>
        <a href="#hero" className="w-display text-2xl" aria-label="Top">
          {monogram}
        </a>
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="w-menu" className="w-display flex items-center gap-2 rounded-full border-2 border-[var(--w-line)] px-4 py-1.5 text-sm" style={{ background: "var(--w-surface)" }}>
          <span className="size-3 rounded-full bg-[#f08a24]" aria-hidden /> {labels.menu}
        </button>
      </div>
      {open && (
        <div id="w-menu" role="dialog" aria-modal="true" aria-label={labels.menu} className="fixed inset-0 z-50 flex flex-col" style={{ background: "color-mix(in oklab, var(--w-bg) 96%, transparent)" }}>
          <div className="flex h-14 items-center justify-end px-4">
            <button type="button" onClick={() => setOpen(false)} aria-label={labels.close} className="grid size-10 place-items-center rounded-full border border-[var(--w-line)]" autoFocus>
              <X className="size-5" />
            </button>
          </div>
          <nav className="flex flex-1 flex-col items-center justify-center gap-5">
            {items
              .filter((i) => present.includes(i.id))
              .map((i) => (
                <a key={i.id} href={`#${i.id}`} onClick={() => setOpen(false)} className="w-display text-2xl hover:underline">
                  {i.label}
                </a>
              ))}
          </nav>
        </div>
      )}
    </>
  );
}
