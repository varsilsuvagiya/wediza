"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Archive, CalendarDays, CreditCard, FileText, Inbox, ScrollText, LayoutDashboard, Menu, Package, Palette, Settings, Truck, Users, X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrandLockup } from "@/components/brand/lotus-mark";

type Item = { href: string; label: string; icon: LucideIcon; phase?: number };

/** Items with `phase` are not built yet: shown disabled so the owner sees what's coming, never a dead link. */
const groups: { label?: string; items: Item[] }[] = [
  { items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard }] },
  {
    label: "Work",
    items: [
      { href: "/admin/projects", label: "Projects", icon: FileText },
      { href: "/admin/inquiries", label: "Inquiries", icon: Inbox },
      { href: "/admin/customers", label: "Customers", icon: Users },
      { href: "/admin/calendar", label: "Calendar", icon: CalendarDays },
    ],
  },
  {
    label: "Studio",
    items: [
      { href: "/admin/templates", label: "Templates", icon: Palette },
      { href: "/admin/packages", label: "Packages", icon: Package },
      { href: "/admin/payments", label: "Payments", icon: CreditCard },
      { href: "/admin/deliveries", label: "Deliveries", icon: Truck },
    ],
  },
  { items: [{ href: "/admin/retention", label: "Retention", icon: Archive }, { href: "/admin/logs", label: "Logs", icon: ScrollText }, { href: "/admin/settings", label: "Settings", icon: Settings }] },
];

/**
 * Fixed-size spinner at the end of a nav item, shown while that link's navigation is pending.
 * Always rendered (opacity toggles) so nothing shifts; appears after 100ms so fast navigations don't flash.
 */
function PendingHint() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden
      className={cn(
        "ml-auto size-3.5 rounded-full border-[1.5px] border-current border-r-transparent opacity-0 transition-opacity",
        pending && "animate-spin opacity-60 delay-100",
      )}
    />
  );
}

export function Sidebar({ footer }: { footer: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-4" aria-label="Admin">
      {groups.map((g, i) => (
        <div key={i}>
          {g.label && <p className="px-3 pb-1.5 text-[0.72rem] font-medium text-black/40">{g.label}</p>}
          <ul className="space-y-0.5">
            {g.items.map((item) => {
              const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
              const Icon = item.icon;
              if (item.phase) {
                return (
                  <li key={item.href}>
                    <span
                      className="flex h-9 cursor-not-allowed items-center gap-3 rounded-lg px-3 text-[0.9rem] text-black/30"
                      title={`Coming in phase ${item.phase}`}
                    >
                      <Icon className="size-4" aria-hidden />
                      {item.label}
                      <span className="ml-auto text-[0.68rem]">soon</span>
                    </span>
                  </li>
                );
              }
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-9 items-center gap-3 rounded-lg px-3 text-[0.9rem] transition-colors",
                      active ? "bg-black/[0.06] font-medium text-ink" : "text-black/60 hover:bg-black/[0.04] hover:text-ink",
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                    {item.label}
                    <PendingHint />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-black/[0.06] bg-[#f6f4f0]/90 px-4 backdrop-blur lg:hidden">
        <BrandLockup className="text-xl" />
        <button type="button" onClick={() => setOpen(true)} className="grid size-9 place-items-center" aria-label="Open menu">
          <Menu className="size-5" />
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" className="absolute inset-0 bg-black/30" aria-label="Close menu" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-[#fbfaf8] shadow-xl">
            <div className="flex h-14 items-center justify-between px-6">
              <BrandLockup className="text-xl" />
              <button type="button" onClick={() => setOpen(false)} className="grid size-9 place-items-center" aria-label="Close menu">
                <X className="size-5" />
              </button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}

      {/* Desktop */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-black/[0.06] bg-[#fbfaf8] lg:flex">
        <div className="flex h-16 items-center px-6">
          <BrandLockup className="text-[1.4rem]" />
          <span className="ml-2 rounded bg-black/[0.05] px-1.5 py-0.5 text-[0.65rem] text-black/50">Studio</span>
        </div>
        {nav}
        {footer}
      </aside>
    </>
  );
}
