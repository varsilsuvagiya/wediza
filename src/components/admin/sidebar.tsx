"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { Dialog } from "@base-ui/react/dialog";
import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandLockup, LotusMark } from "@/components/brand/lotus-mark";
import { Tip } from "@/components/admin/overlays";
import { isActive, navGroups } from "@/components/admin/nav";

/* ── Shell state: collapsed rail (desktop) and drawer (mobile) ── */

type Shell = { collapsed: boolean; toggleCollapsed: () => void; mobileOpen: boolean; setMobileOpen: (v: boolean) => void };
const ShellContext = createContext<Shell | null>(null);
export function useShell() {
  const s = useContext(ShellContext);
  if (!s) throw new Error("useShell must be used inside <ShellProvider>");
  return s;
}

/**
 * The collapsed state lives on <html data-sidebar> (set before paint by the inline script in the admin
 * root layout) and in localStorage, so the rail never flashes open on load.
 */
const SIDEBAR_EVENT = "wz-sidebar";
const subscribeSidebar = (cb: () => void) => {
  window.addEventListener(SIDEBAR_EVENT, cb);
  return () => window.removeEventListener(SIDEBAR_EVENT, cb);
};
const readSidebar = () => document.documentElement.dataset.sidebar === "collapsed";

export function ShellProvider({ children }: { children: ReactNode }) {
  // Server snapshot is "expanded"; React swaps to the real value right after hydration without a mismatch.
  const collapsed = useSyncExternalStore(subscribeSidebar, readSidebar, () => false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleCollapsed = useCallback(() => {
    const next = !readSidebar();
    document.documentElement.dataset.sidebar = next ? "collapsed" : "expanded";
    try {
      localStorage.setItem("wz-sidebar", next ? "collapsed" : "expanded");
    } catch {}
    window.dispatchEvent(new Event(SIDEBAR_EVENT));
  }, []);
  return <ShellContext value={{ collapsed, toggleCollapsed, mobileOpen, setMobileOpen }}>{children}</ShellContext>;
}

/* ── Nav list ──────────────────────────────────────────────── */

/** Spinner shown at the end of a nav item while its navigation is pending (after 120ms, so fast ones don't flash). */
function PendingHint({ rail }: { rail: boolean }) {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden
      className={cn(
        "size-3 shrink-0 rounded-full border-[1.5px] border-current border-r-transparent opacity-0 transition-opacity",
        rail ? "absolute top-1.5 right-1.5 size-2.5" : "ml-auto",
        pending && "animate-spin opacity-50 delay-[120ms]",
      )}
    />
  );
}

function NavList({ rail, onNavigate }: { rail: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className={cn("flex flex-1 flex-col gap-5 overflow-y-auto overflow-x-hidden py-3", rail ? "px-2.5" : "px-3")} aria-label="Studio">
      {navGroups.map((g, i) => (
        <div key={i}>
          {g.label &&
            (rail ? (
              <div className="mx-auto mb-2 h-px w-6 bg-line" aria-hidden />
            ) : (
              <p className="px-2.5 pb-1.5 text-[0.7rem] font-medium tracking-wide text-fg-subtle">{g.label}</p>
            ))}
          <ul className="space-y-px">
            {g.items.map((item) => {
              const active = isActive(item.href, pathname);
              const Icon = item.icon;
              const link = (
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  aria-label={rail ? item.label : undefined}
                  className={cn(
                    "group relative flex h-8.5 items-center gap-2.5 rounded-lg text-[0.875rem] transition-colors duration-150",
                    rail ? "justify-center" : "px-2.5",
                    active ? "bg-primary-soft font-medium text-primary" : "text-fg-muted hover:bg-surface-3/70 hover:text-fg",
                  )}
                >
                  {active && <span className="absolute top-1.5 bottom-1.5 -left-3 w-[3px] rounded-r-full bg-primary" aria-hidden style={rail ? { left: "-0.625rem" } : undefined} />}
                  <Icon className={cn("size-4 shrink-0", active ? "text-primary" : "text-fg-subtle group-hover:text-fg-muted")} aria-hidden />
                  {!rail && <span className="truncate">{item.label}</span>}
                  <PendingHint rail={rail} />
                </Link>
              );
              return (
                <li key={item.href}>
                  {rail ? (
                    <Tip label={item.label} side="right">
                      {link}
                    </Tip>
                  ) : (
                    link
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/* ── Sidebar ───────────────────────────────────────────────── */

export function Sidebar() {
  const { collapsed, toggleCollapsed, mobileOpen, setMobileOpen } = useShell();
  const pathname = usePathname();
  // Close the drawer when the route changes (covers back/forward too).
  useEffect(() => setMobileOpen(false), [pathname, setMobileOpen]);

  return (
    <>
      {/* Desktop: fixed rail. Width comes from --sb-w on <html> so the content padding matches without JS. */}
      <aside className="wz-sidebar fixed inset-y-0 left-0 z-30 hidden w-[var(--sb-w)] flex-col border-r border-line bg-surface-2 transition-[width] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] lg:flex">
        <div className={cn("flex h-14 shrink-0 items-center", collapsed ? "justify-center px-2" : "px-5")}>
          <Link href="/admin" className="flex items-center gap-2 rounded" aria-label="Wediza Studio, overview">
            {collapsed ? <LotusMark className="size-6 text-kumkum" /> : <BrandLockup className="text-[1.3rem]" />}
            {!collapsed && <span className="rounded-md bg-surface-3 px-1.5 py-0.5 text-[0.65rem] font-medium text-fg-muted">Studio</span>}
          </Link>
        </div>
        <NavList rail={collapsed} />
        <div className={cn("shrink-0 border-t border-line p-2.5", collapsed && "flex justify-center")}>
          <Tip label={collapsed ? "Expand sidebar" : "Collapse sidebar"} side="right">
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!collapsed}
              className={cn("flex h-8 items-center gap-2.5 rounded-lg text-[0.82rem] text-fg-subtle transition-colors hover:bg-surface-3/70 hover:text-fg", collapsed ? "w-9 justify-center" : "w-full px-2.5")}
            >
              {collapsed ? <PanelLeftOpen className="size-4" aria-hidden /> : <PanelLeftClose className="size-4" aria-hidden />}
              {!collapsed && "Collapse"}
            </button>
          </Tip>
        </div>
      </aside>

      {/* Mobile: modal drawer (focus trapped, Esc closes). */}
      <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <Dialog.Portal>
          <Dialog.Backdrop className="wz-fade fixed inset-0 z-40 bg-fg/25 lg:hidden" />
          <Dialog.Popup className="wz-drawer fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-line bg-surface-2 shadow-xl lg:hidden">
            <Dialog.Title className="sr-only">Menu</Dialog.Title>
            <div className="flex h-14 items-center justify-between px-5">
              <BrandLockup className="text-xl" />
              <Dialog.Close className="-mr-2 grid size-9 place-items-center rounded-lg text-fg-muted hover:bg-surface-3/70" aria-label="Close menu">
                <X className="size-5" />
              </Dialog.Close>
            </div>
            <NavList rail={false} onNavigate={() => setMobileOpen(false)} />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
