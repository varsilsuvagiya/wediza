"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState, useTransition } from "react";
import { Menu as MenuIcon, Bell, ChevronRight, LogOut, Search, Settings } from "lucide-react";
import { Menu } from "@base-ui/react/menu";
import { logout } from "@/features/auth/actions";
import { cn } from "@/lib/utils";
import { LotusMark } from "@/components/brand/lotus-mark";
import { Tip } from "@/components/admin/overlays";
import { crumbsFor } from "@/components/admin/nav";
import { useShell } from "@/components/admin/sidebar";
import { CommandPalette } from "@/components/admin/command-palette";
import { confirmLeave } from "@/components/admin/unsaved-guard";

export type TopbarAdmin = { displayName: string; email: string | undefined };

export function Topbar({ admin, attention }: { admin: TopbarAdmin | null; attention: number }) {
  const pathname = usePathname();
  const crumbs = crumbsFor(pathname);
  const { setMobileOpen } = useShell();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [signingOut, startSignOut] = useTransition();

  // ⌘K / Ctrl+K opens quick find from anywhere; "/" too when not typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest?.("input, textarea, select, [contenteditable=true]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-canvas/85 px-3 backdrop-blur-md sm:px-5 lg:px-8">
      <button type="button" onClick={() => setMobileOpen(true)} className="-ml-1 grid size-9 place-items-center rounded-lg text-fg-muted hover:bg-surface-3/70 lg:hidden" aria-label="Open menu">
        <MenuIcon className="size-5" />
      </button>
      <Link href="/admin" className="mr-1 lg:hidden" aria-label="Overview">
        <LotusMark className="size-6 text-kumkum" />
      </Link>

      {/* Breadcrumbs: full trail on desktop, current page on mobile. */}
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex min-w-0 items-center gap-1 text-[0.85rem]">
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            return (
              <Fragment key={c.href}>
                {i > 0 && <ChevronRight className="hidden size-3.5 shrink-0 text-fg-subtle/70 sm:block" aria-hidden />}
                <li className={cn("min-w-0", !last && "hidden sm:block")}>
                  {last ? (
                    <span aria-current="page" className="block truncate font-medium text-fg">
                      {c.label}
                    </span>
                  ) : (
                    <Link href={c.href} className="block truncate rounded text-fg-subtle transition-colors hover:text-fg">
                      {c.label}
                    </Link>
                  )}
                </li>
              </Fragment>
            );
          })}
        </ol>
      </nav>

      <button
        type="button"
        onClick={() => setPaletteOpen(true)}
        className="flex h-8.5 items-center gap-2 rounded-lg border border-line bg-surface px-2.5 text-[0.82rem] text-fg-subtle transition-colors hover:border-line-strong hover:text-fg-muted sm:w-52 md:w-60"
        aria-label="Quick find"
        aria-keyshortcuts="Control+K Meta+K"
      >
        <Search className="size-4 shrink-0" aria-hidden />
        <span className="hidden flex-1 truncate text-left sm:inline">Quick find…</span>
        <kbd className="hidden rounded border border-line bg-surface-2 px-1.5 font-sans text-[0.68rem] text-fg-subtle md:inline">Ctrl K</kbd>
      </button>

      <Tip label={attention > 0 ? `${attention} project${attention === 1 ? "" : "s"} waiting on you` : "Nothing waiting on you"} side="bottom">
        <Link href="/admin#attention" className="relative grid size-9 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-surface-3/70 hover:text-fg" aria-label={`Needs your action: ${attention}`}>
          <Bell className="size-4.5" aria-hidden />
          {attention > 0 && (
            <span className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[0.62rem] font-semibold text-primary-foreground tabular-nums">
              {attention > 99 ? "99+" : attention}
            </span>
          )}
        </Link>
      </Tip>

      <Menu.Root>
        <Menu.Trigger className="grid size-9 place-items-center rounded-full" aria-label="Account menu">
          <span className="grid size-7.5 place-items-center rounded-full bg-primary-soft text-[0.8rem] font-semibold text-primary ring-1 ring-primary/15">
            {(admin?.displayName ?? "·").slice(0, 1).toUpperCase()}
          </span>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner side="bottom" align="end" sideOffset={6} className="z-50">
            <Menu.Popup className="wz-pop w-60 origin-[var(--transform-origin)] rounded-xl border border-line bg-surface p-1.5 shadow-[0_12px_32px_-8px_rgb(40_20_10/0.2)] outline-none">
              <div className="px-2.5 py-2">
                <p className="truncate text-sm font-medium text-fg">{admin?.displayName}</p>
                <p className="truncate text-xs text-fg-subtle">{admin?.email}</p>
              </div>
              <Menu.Separator className="my-1 h-px bg-line" />
              <Menu.Item render={<Link href="/admin/settings" />} className="flex h-8.5 cursor-default items-center gap-2.5 rounded-lg px-2.5 text-sm text-fg-muted outline-none data-highlighted:bg-surface-2 data-highlighted:text-fg">
                <Settings className="size-4" aria-hidden />
                Settings
              </Menu.Item>
              <Menu.Item
                onClick={async () => {
                  if (!(await confirmLeave())) return;
                  startSignOut(() => logout());
                }}
                disabled={signingOut}
                className="flex h-8.5 cursor-default items-center gap-2.5 rounded-lg px-2.5 text-sm text-fg-muted outline-none data-highlighted:bg-surface-2 data-highlighted:text-fg data-disabled:opacity-50"
              >
                <LogOut className="size-4" aria-hidden />
                {signingOut ? "Signing out…" : "Sign out"}
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </header>
  );
}
